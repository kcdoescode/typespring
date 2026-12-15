package com.kcdoescode.typespring.execution.web;

import org.jspecify.annotations.Nullable;

public record TestCaseResult(
        String name,
        boolean passed,
        @Nullable String expected,
        @Nullable String actual,
        String message
) {
}
