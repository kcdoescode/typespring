package com.kcdoescode.typespring.execution.config;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties(prefix = "typespring.execution")
public record ExecutionProperties(
        @NotBlank String baseUrl,
        String apiKey,
        @NotBlank String compiler,
        @Min(1) int timeoutSeconds,
        @Min(1) int maxRequestsPerMinute
) {

    public ExecutionProperties {
        baseUrl = (baseUrl == null || baseUrl.isBlank())
                ? "https://api.onlinecompiler.io"
                : baseUrl.trim();
        apiKey = apiKey == null ? "" : apiKey.trim();
        compiler = (compiler == null || compiler.isBlank())
                ? "openjdk-25"
                : compiler.trim();
        timeoutSeconds = timeoutSeconds <= 0 ? 20 : timeoutSeconds;
        maxRequestsPerMinute = maxRequestsPerMinute <= 0 ? 15 : maxRequestsPerMinute;
    }
}
