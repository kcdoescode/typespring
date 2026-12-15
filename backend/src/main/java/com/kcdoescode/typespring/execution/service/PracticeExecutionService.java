package com.kcdoescode.typespring.execution.service;

import com.kcdoescode.typespring.catalog.domain.Question;
import com.kcdoescode.typespring.catalog.domain.QuestionRepository;
import com.kcdoescode.typespring.common.ResourceNotFoundException;
import com.kcdoescode.typespring.execution.gateway.CodeExecutionGateway;
import com.kcdoescode.typespring.execution.gateway.SandboxExecutionResult;
import com.kcdoescode.typespring.execution.service.JavaHarnessAssembler.AssembledProgram;
import com.kcdoescode.typespring.execution.web.ExecutionResponse;
import com.kcdoescode.typespring.execution.web.ExecutionStatus;
import com.kcdoescode.typespring.execution.web.RunCodeRequest;
import com.kcdoescode.typespring.execution.web.TestCaseResult;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Pattern;
import org.springframework.stereotype.Service;

@Service
public class PracticeExecutionService {

    private static final Pattern TEMP_JAVA_PATH_PATTERN = Pattern.compile("(?:[A-Za-z]:)?[^\\s:]*Main\\.java:");

    private final QuestionRepository questionRepository;
    private final CodeExecutionGateway codeExecutionGateway;
    private final JavaHarnessAssembler harnessAssembler;

    public PracticeExecutionService(
            QuestionRepository questionRepository,
            CodeExecutionGateway codeExecutionGateway,
            JavaHarnessAssembler harnessAssembler
    ) {
        this.questionRepository = questionRepository;
        this.codeExecutionGateway = codeExecutionGateway;
        this.harnessAssembler = harnessAssembler;
    }

    // Intentionally not @Transactional so the DB connection is released before calling the remote sandbox.
    public ExecutionResponse runCode(RunCodeRequest request) {
        Question question = questionRepository.findWithModuleAndTrackBySlug(request.questionSlug().trim())
                .orElseThrow(() -> new ResourceNotFoundException("Question not found: " + request.questionSlug()));

        AssembledProgram assembled = harnessAssembler.assemble(question, request.code());
        SandboxExecutionResult sandboxResult = codeExecutionGateway.executeJava(assembled.sourceCode(), "");

        return evaluateResult(question, assembled, sandboxResult);
    }

    private ExecutionResponse evaluateResult(
            Question question,
            AssembledProgram assembled,
            SandboxExecutionResult sandboxResult
    ) {
        ParsedOutput parsed = parseSandboxStdout(sandboxResult.output());
        String sanitizedStderr = sanitizeStderr(sandboxResult.error());

        if (sandboxResult.exitCode() != 0) {
            boolean compileError = isCompileError(sandboxResult.error());
            ExecutionStatus status = compileError ? ExecutionStatus.COMPILE_ERROR : ExecutionStatus.RUNTIME_ERROR;
            String checkName = compileError ? "Compilation" : "Runtime execution";
            String message = firstNonBlankLine(sanitizedStderr, status == ExecutionStatus.COMPILE_ERROR
                    ? "Compilation failed."
                    : "Program exited with code " + sandboxResult.exitCode() + ".");
            int totalTests = assembled.expectedTestCount();
            List<TestCaseResult> results = List.of(new TestCaseResult(checkName, false, null, null, message));
            String summary = compileError
                    ? "Compilation failed. Fix the compiler errors and run again."
                    : "Runtime error occurred during execution (exit code " + sandboxResult.exitCode() + ").";

            return new ExecutionResponse(
                    status,
                    parsed.studentStdout(),
                    sanitizedStderr,
                    sandboxResult.exitCode(),
                    sandboxResult.executionTimeMs(),
                    0,
                    totalTests,
                    results,
                    summary
            );
        }

        if (assembled.structuredTests()) {
            List<TestCaseResult> results = parsed.testResults();
            if (results.isEmpty()) {
                return new ExecutionResponse(
                        ExecutionStatus.FAILED,
                        parsed.studentStdout(),
                        sanitizedStderr,
                        sandboxResult.exitCode(),
                        sandboxResult.executionTimeMs(),
                        0,
                        assembled.expectedTestCount(),
                        List.of(new TestCaseResult("Verification", false, null, null, "No test checks completed.")),
                        "Verification checks did not complete."
                );
            }

            int passedCount = (int) results.stream().filter(TestCaseResult::passed).count();
            int totalCount = results.size();
            boolean allPassed = passedCount == totalCount;
            return new ExecutionResponse(
                    allPassed ? ExecutionStatus.PASSED : ExecutionStatus.FAILED,
                    parsed.studentStdout(),
                    sanitizedStderr,
                    sandboxResult.exitCode(),
                    sandboxResult.executionTimeMs(),
                    passedCount,
                    totalCount,
                    results,
                    allPassed
                            ? "All " + totalCount + (totalCount == 1 ? " check passed." : " checks passed.")
                            : passedCount + " of " + totalCount + " checks passed."
            );
        }

        String expected = normalizeOutput(question.getSampleOutput());
        String actual = normalizeOutput(parsed.studentStdout());
        boolean matched = expected.equals(actual);
        TestCaseResult outputCheck = new TestCaseResult(
                "Expected output",
                matched,
                expected,
                actual,
                matched ? "Program output matched expected output." : "Output did not match expected output."
        );

        return new ExecutionResponse(
                matched ? ExecutionStatus.PASSED : ExecutionStatus.FAILED,
                parsed.studentStdout(),
                sanitizedStderr,
                sandboxResult.exitCode(),
                sandboxResult.executionTimeMs(),
                matched ? 1 : 0,
                1,
                List.of(outputCheck),
                matched
                        ? "All checks passed."
                        : "Program ran, but output did not match the expected result."
        );
    }

    private ParsedOutput parseSandboxStdout(String rawOutput) {
        if (rawOutput == null || rawOutput.isEmpty()) {
            return new ParsedOutput("", List.of());
        }
        String normalized = rawOutput.replace("\r\n", "\n").replace("\r", "\n");
        StringBuilder studentOut = new StringBuilder();
        List<TestCaseResult> testResults = new ArrayList<>();

        String[] lines = normalized.split("\n", -1);
        for (int i = 0; i < lines.length; i++) {
            String line = lines[i];
            if (line.startsWith(JavaHarnessAssembler.TEST_MARKER_PREFIX)) {
                String[] parts = line.split("\\|", 4);
                String index = parts.length > 1 ? parts[1] : String.valueOf(testResults.size() + 1);
                boolean passed = parts.length > 2 && "true".equals(parts[2]);
                String detail = parts.length > 3 ? parts[3] : "";
                testResults.add(new TestCaseResult(
                        "Test " + index,
                        passed,
                        null,
                        null,
                        passed ? "Passed." : (detail.isBlank() ? "Check failed." : detail)
                ));
            } else {
                if (i == lines.length - 1 && line.isEmpty() && studentOut.length() > 0) {
                    continue;
                }
                if (studentOut.length() > 0) {
                    studentOut.append('\n');
                }
                studentOut.append(line);
            }
        }
        if (normalized.endsWith("\n") && studentOut.length() > 0) {
            studentOut.append('\n');
        }

        return new ParsedOutput(studentOut.toString(), List.copyOf(testResults));
    }

    private static boolean isCompileError(String error) {
        if (error == null || error.isBlank()) {
            return false;
        }
        String lower = error.toLowerCase();
        return lower.contains("error: ")
                || lower.contains("cannot find symbol")
                || lower.contains("';' expected")
                || lower.contains("reached end of file while parsing")
                || lower.contains("compilation failed");
    }

    private static String sanitizeStderr(String rawError) {
        if (rawError == null || rawError.isBlank()) {
            return "";
        }
        String normalized = rawError.replace("\r\n", "\n").replace("\r", "\n");
        List<String> cleaned = new ArrayList<>();
        for (String line : normalized.split("\n", -1)) {
            if (line.contains("__TS_TEST__") || line.contains("__check(")) {
                continue;
            }
            String replaced = TEMP_JAVA_PATH_PATTERN.matcher(line).replaceAll("Solution.java:");
            cleaned.add(replaced);
        }
        return String.join("\n", cleaned).strip();
    }

    private static String firstNonBlankLine(String text, String fallback) {
        if (text != null) {
            for (String line : text.split("\n")) {
                if (!line.isBlank()) {
                    return line.trim();
                }
            }
        }
        return fallback;
    }

    private static String normalizeOutput(String output) {
        if (output == null) {
            return "";
        }
        return output.replace("\r\n", "\n").replace("\r", "\n").strip();
    }

    private record ParsedOutput(String studentStdout, List<TestCaseResult> testResults) {
    }
}
