package com.kcdoescode.typespring.execution.web;

import java.util.List;
import org.jspecify.annotations.Nullable;

public record ExecutionResponse(
        ExecutionStatus status,
        String stdout,
        String stderr,
        int exitCode,
        @Nullable Long executionTimeMs,
        int passedTests,
        int totalTests,
        List<TestCaseResult> testResults,
        String summary
) {
}
