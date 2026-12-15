package com.kcdoescode.typespring.execution.web;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RunCodeRequest(
        @NotBlank(message = "questionSlug is required")
        String questionSlug,
        @NotBlank(message = "code must not be blank")
        @Size(max = 20000, message = "code must not exceed 20000 characters")
        String code
) {
}
