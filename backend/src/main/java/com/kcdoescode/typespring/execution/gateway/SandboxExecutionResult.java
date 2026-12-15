package com.kcdoescode.typespring.execution.gateway;

import org.jspecify.annotations.Nullable;

public record SandboxExecutionResult(
        String output,
        String error,
        int exitCode,
        @Nullable Long executionTimeMs,
        @Nullable String memory
) {
}
