package com.kcdoescode.typespring.execution.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import com.kcdoescode.typespring.catalog.domain.Difficulty;
import com.kcdoescode.typespring.catalog.domain.LessonType;
import com.kcdoescode.typespring.catalog.domain.LineCallout;
import com.kcdoescode.typespring.catalog.domain.Module;
import com.kcdoescode.typespring.catalog.domain.Question;
import com.kcdoescode.typespring.catalog.domain.QuestionRepository;
import com.kcdoescode.typespring.catalog.domain.Track;
import com.kcdoescode.typespring.common.ResourceNotFoundException;
import com.kcdoescode.typespring.execution.gateway.CodeExecutionGateway;
import com.kcdoescode.typespring.execution.gateway.SandboxExecutionResult;
import com.kcdoescode.typespring.execution.web.ExecutionResponse;
import com.kcdoescode.typespring.execution.web.ExecutionStatus;
import com.kcdoescode.typespring.execution.web.RunCodeRequest;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class PracticeExecutionServiceTest {

    @Mock
    private QuestionRepository questionRepository;

    @Mock
    private CodeExecutionGateway codeExecutionGateway;

    private PracticeExecutionService executionService;

    @BeforeEach
    void setUp() {
        executionService = new PracticeExecutionService(
                questionRepository,
                codeExecutionGateway,
                new JavaHarnessAssembler()
        );
    }

    @Test
    void runCodeReturnsPassedWhenStandaloneOutputMatchesSampleOutput() {
        Question helloWorld = buildQuestion("hello-world", "Hello, World!", "main();");
        when(questionRepository.findWithModuleAndTrackBySlug("hello-world")).thenReturn(Optional.of(helloWorld));
        when(codeExecutionGateway.executeJava(anyString(), eq("")))
                .thenReturn(new SandboxExecutionResult("Hello, World!\n", "", 0, 28L, "8192"));

        ExecutionResponse response = executionService.runCode(new RunCodeRequest(
                "hello-world",
                "void main() { IO.println(\"Hello, World!\"); }"
        ));

        assertThat(response.status()).isEqualTo(ExecutionStatus.PASSED);
        assertThat(response.stdout()).isEqualTo("Hello, World!\n");
        assertThat(response.stderr()).isEmpty();
        assertThat(response.exitCode()).isZero();
        assertThat(response.executionTimeMs()).isEqualTo(28L);
        assertThat(response.passedTests()).isEqualTo(1);
        assertThat(response.totalTests()).isEqualTo(1);
        assertThat(response.testResults()).singleElement().satisfies(tc -> {
            assertThat(tc.passed()).isTrue();
            assertThat(tc.expected()).isEqualTo("Hello, World!");
            assertThat(tc.actual()).isEqualTo("Hello, World!");
        });
    }

    @Test
    void runCodePreservesActualStdoutWhenStandaloneOutputDoesNotMatch() {
        Question helloWorld = buildQuestion("hello-world", "Hello, World!", "main();");
        when(questionRepository.findWithModuleAndTrackBySlug("hello-world")).thenReturn(Optional.of(helloWorld));
        when(codeExecutionGateway.executeJava(anyString(), eq("")))
                .thenReturn(new SandboxExecutionResult("Hellloo\n", "", 0, 19L, "8192"));

        ExecutionResponse response = executionService.runCode(new RunCodeRequest(
                "hello-world",
                "void main() { IO.println(\"Hellloo\"); }"
        ));

        assertThat(response.status()).isEqualTo(ExecutionStatus.FAILED);
        assertThat(response.stdout()).isEqualTo("Hellloo\n");
        assertThat(response.passedTests()).isZero();
        assertThat(response.totalTests()).isEqualTo(1);
        assertThat(response.testResults()).singleElement().satisfies(tc -> {
            assertThat(tc.passed()).isFalse();
            assertThat(tc.expected()).isEqualTo("Hello, World!");
            assertThat(tc.actual()).isEqualTo("Hellloo");
        });
    }

    @Test
    void runCodeReturnsCompileErrorAndSanitizesTempPath() {
        Question question = buildQuestion("sum-range", "15", "assert sumRange(5) == 15;");
        when(questionRepository.findWithModuleAndTrackBySlug("sum-range")).thenReturn(Optional.of(question));
        when(codeExecutionGateway.executeJava(anyString(), eq("")))
                .thenReturn(new SandboxExecutionResult(
                        "",
                        "/sandbox/tmp123/Main.java:14: error: ';' expected\n    return total\n                ^",
                        1,
                        null,
                        null
                ));

        ExecutionResponse response = executionService.runCode(new RunCodeRequest(
                "sum-range",
                "int sumRange(int limit) { return limit }"
        ));

        assertThat(response.status()).isEqualTo(ExecutionStatus.COMPILE_ERROR);
        assertThat(response.stderr()).startsWith("Solution.java:14: error: ';' expected");
        assertThat(response.stderr()).doesNotContain("/sandbox/tmp123/");
        assertThat(response.passedTests()).isZero();
        assertThat(response.totalTests()).isEqualTo(1);
    }

    @Test
    void runCodeReturnsRuntimeErrorOnUncaughtExceptionExit() {
        Question question = buildQuestion("hello-world", "Hello, World!", "main();");
        when(questionRepository.findWithModuleAndTrackBySlug("hello-world")).thenReturn(Optional.of(question));
        when(codeExecutionGateway.executeJava(anyString(), eq("")))
                .thenReturn(new SandboxExecutionResult(
                        "debug line\n",
                        "Exception in thread \"main\" java.lang.NullPointerException: Cannot invoke \"String.trim()\"\n\tat Main.main(Main.java:3)",
                        1,
                        15L,
                        "8192"
                ));

        ExecutionResponse response = executionService.runCode(new RunCodeRequest(
                "hello-world",
                "void main() { String s = null; IO.println(s.trim()); }"
        ));

        assertThat(response.status()).isEqualTo(ExecutionStatus.RUNTIME_ERROR);
        assertThat(response.stdout()).isEqualTo("debug line\n");
        assertThat(response.stderr()).contains("NullPointerException");
        assertThat(response.exitCode()).isEqualTo(1);
    }

    @Test
    void runCodeParsesStructuredHarnessTestsAndStripsInternalMarkersFromStdout() {
        Question question = buildQuestion(
                "fix-null-pointer-bug",
                "core-java",
                "assert \"\".equals(normalizeSlug(null)); assert \"core-java\".equals(normalizeSlug(\"  Core-Java \"));"
        );
        when(questionRepository.findWithModuleAndTrackBySlug("fix-null-pointer-bug"))
                .thenReturn(Optional.of(question));
        when(codeExecutionGateway.executeJava(anyString(), eq("")))
                .thenReturn(new SandboxExecutionResult(
                        "trace: normalizing\n__TS_TEST__|1|false|NullPointerException\n__TS_TEST__|2|true|\n",
                        "",
                        0,
                        31L,
                        "8192"
                ));

        ExecutionResponse response = executionService.runCode(new RunCodeRequest(
                "fix-null-pointer-bug",
                "String normalizeSlug(String slug) { return slug.trim().toLowerCase(); }"
        ));

        assertThat(response.status()).isEqualTo(ExecutionStatus.FAILED);
        assertThat(response.stdout()).isEqualTo("trace: normalizing\n");
        assertThat(response.stdout()).doesNotContain("__TS_TEST__");
        assertThat(response.passedTests()).isEqualTo(1);
        assertThat(response.totalTests()).isEqualTo(2);
        assertThat(response.testResults()).hasSize(2);
        assertThat(response.testResults().get(0).passed()).isFalse();
        assertThat(response.testResults().get(0).message()).isEqualTo("NullPointerException");
        assertThat(response.testResults().get(1).passed()).isTrue();
    }

    @Test
    void runCodeThrowsNotFoundWhenQuestionSlugDoesNotExist() {
        when(questionRepository.findWithModuleAndTrackBySlug("missing-slug")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> executionService.runCode(new RunCodeRequest("missing-slug", "void main() {}")))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessage("Question not found: missing-slug");
        verify(questionRepository).findWithModuleAndTrackBySlug("missing-slug");
        verifyNoInteractions(codeExecutionGateway);
    }

    private Question buildQuestion(String slug, String sampleOutput, String testHarness) {
        Track track = new Track("core-java", "Core Java", "Java syntax.", 1);
        Module module = new Module(track, "java-basics", "Chapter 1: First Steps", "First steps.", 1);
        return new Question(
                module,
                slug,
                "Test Lesson",
                Difficulty.BEGINNER,
                LessonType.STANDARD,
                "Solve the task.",
                "void main() {}",
                "void main() {}",
                sampleOutput,
                testHarness,
                "Explanation.",
                List.of(new LineCallout(1, "Main", "Entrypoint.")),
                1
        );
    }
}
