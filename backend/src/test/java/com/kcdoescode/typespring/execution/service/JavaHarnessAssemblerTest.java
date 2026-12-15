package com.kcdoescode.typespring.execution.service;

import static org.assertj.core.api.Assertions.assertThat;

import com.kcdoescode.typespring.catalog.domain.Difficulty;
import com.kcdoescode.typespring.catalog.domain.LessonType;
import com.kcdoescode.typespring.catalog.domain.LineCallout;
import com.kcdoescode.typespring.catalog.domain.Module;
import com.kcdoescode.typespring.catalog.domain.Question;
import com.kcdoescode.typespring.catalog.domain.Track;
import com.kcdoescode.typespring.execution.service.JavaHarnessAssembler.AssembledProgram;
import java.util.List;
import org.junit.jupiter.api.Test;

class JavaHarnessAssemblerTest {

    private final JavaHarnessAssembler assembler = new JavaHarnessAssembler();

    @Test
    void leavesStandaloneCompactProgramUnwrapped() {
        Question question = question("hello-world", "main();");

        AssembledProgram assembled = assembler.assemble(
                question,
                "void main() {\r\n    IO.println(\"Hello, World!\");\r\n}"
        );

        assertThat(assembled.structuredTests()).isFalse();
        assertThat(assembled.expectedTestCount()).isEqualTo(1);
        assertThat(assembled.sourceCode()).isEqualTo("void main() {\n    IO.println(\"Hello, World!\");\n}");
    }

    @Test
    void hoistsTrackItemAndConvertsAssertionsInCoreJavaHarness() {
        Question question = question(
                "stream-filter-and-grouping",
                "record TrackItem(String slug, boolean active) {} assert List.of(\"a\").equals(activeSlugs(List.of()));"
        );

        AssembledProgram assembled = assembler.assemble(
                question,
                "import java.util.List;\npublic List<String> activeSlugs(List<TrackItem> items) { return List.of(\"a\"); }"
        );

        assertThat(assembled.structuredTests()).isTrue();
        assertThat(assembled.expectedTestCount()).isEqualTo(1);
        assertThat(assembled.sourceCode()).contains("class Main {");
        assertThat(assembled.sourceCode()).contains("record TrackItem(String slug, boolean active) {}");
        assertThat(assembled.sourceCode()).contains("__check(1,");
        assertThat(assembled.sourceCode()).doesNotContain("    import java.util.List;");
    }

    @Test
    void stripsSpringImportsAndAddsStubsForSpringLessons() {
        Question question = question(
                "fix-missing-rest-controller",
                "// Verified via Spring MVC @RestController and @RequestBody semantics"
        );

        AssembledProgram assembled = assembler.assemble(
                question,
                "import org.springframework.web.bind.annotation.RestController;\n@RestController public class NoteController {}"
        );

        assertThat(assembled.structuredTests()).isTrue();
        assertThat(assembled.expectedTestCount()).isEqualTo(2);
        assertThat(assembled.sourceCode()).doesNotContain("import org.springframework.");
        assertThat(assembled.sourceCode()).contains("@interface RestController {}");
        assertThat(assembled.sourceCode()).contains("NoteController.class.isAnnotationPresent(RestController.class)");
    }

    private Question question(String slug, String testHarness) {
        Track track = new Track("core-java", "Core Java", "Desc", 1);
        Module module = new Module(track, "java-basics", "Ch 1", "Desc", 1);
        return new Question(
                module,
                slug,
                "Title",
                Difficulty.BEGINNER,
                LessonType.STANDARD,
                "Prompt",
                "void main() {}",
                "void main() {}",
                "Out",
                testHarness,
                "Explanation",
                List.of(new LineCallout(1, "Label", "Text")),
                1
        );
    }
}
