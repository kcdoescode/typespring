package com.kcdoescode.typespring.execution.gateway;

import com.kcdoescode.typespring.execution.config.ExecutionProperties;
import java.net.SocketTimeoutException;
import java.net.http.HttpClient;
import java.net.http.HttpTimeoutException;
import java.time.Duration;
import org.jspecify.annotations.Nullable;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;

@Component
public class OnlineCompilerGateway implements CodeExecutionGateway {

    private static final Logger log = LoggerFactory.getLogger(OnlineCompilerGateway.class);
    private static final String RUN_SYNC_PATH = "/api/run-code-sync/";

    private final ExecutionProperties properties;
    private final RestClient restClient;

    @Autowired
    public OnlineCompilerGateway(ExecutionProperties properties) {
        this(properties, buildRestClient(properties));
    }

    OnlineCompilerGateway(ExecutionProperties properties, RestClient restClient) {
        this.properties = properties;
        this.restClient = restClient;
    }

    private static RestClient buildRestClient(ExecutionProperties properties) {
        HttpClient httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(5))
                .build();
        JdkClientHttpRequestFactory requestFactory = new JdkClientHttpRequestFactory(httpClient);
        requestFactory.setReadTimeout(Duration.ofSeconds(properties.timeoutSeconds()));

        return RestClient.builder()
                .baseUrl(properties.baseUrl())
                .requestFactory(requestFactory)
                .build();
    }

    @Override
    public SandboxExecutionResult executeJava(String sourceCode, String stdin) {
        String apiKey = properties.apiKey();
        if (apiKey == null || apiKey.isBlank()) {
            throw new ExecutionUnavailableException("Code execution sandbox is not configured.");
        }

        OnlineCompilerRequest payload = new OnlineCompilerRequest(
                properties.compiler(),
                sourceCode,
                stdin == null ? "" : stdin
        );

        try {
            OnlineCompilerResponse body = restClient.post()
                    .uri(RUN_SYNC_PATH)
                    .header(HttpHeaders.AUTHORIZATION, apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .accept(MediaType.APPLICATION_JSON)
                    .body(payload)
                    .retrieve()
                    .body(OnlineCompilerResponse.class);

            if (body == null) {
                throw new ExecutionUpstreamException("Code execution sandbox returned an empty response.");
            }

            return new SandboxExecutionResult(
                    body.output() != null ? body.output() : "",
                    body.error() != null ? body.error() : "",
                    body.exit_code() != null ? body.exit_code() : 1,
                    parseExecutionTimeMs(body.time()),
                    body.memory()
            );
        } catch (RestClientResponseException ex) {
            log.warn("OnlineCompiler sandbox returned HTTP status {}", ex.getStatusCode().value());
            throw new ExecutionUpstreamException("Code execution sandbox returned an error response.");
        } catch (ResourceAccessException ex) {
            if (isTimeout(ex)) {
                log.warn("OnlineCompiler sandbox request timed out");
                throw new ExecutionTimeoutException("Code execution timed out.");
            }
            log.warn("OnlineCompiler sandbox request failed: {}", ex.getClass().getSimpleName());
            throw new ExecutionUpstreamException("Code execution sandbox could not be reached.");
        } catch (RestClientException ex) {
            log.warn("OnlineCompiler sandbox client error: {}", ex.getClass().getSimpleName());
            throw new ExecutionUpstreamException("Code execution sandbox failed to respond.");
        }
    }

    private static boolean isTimeout(Throwable ex) {
        Throwable current = ex;
        while (current != null) {
            if (current instanceof HttpTimeoutException || current instanceof SocketTimeoutException) {
                return true;
            }
            current = current.getCause();
        }
        return false;
    }

    private static @Nullable Long parseExecutionTimeMs(@Nullable String timeSeconds) {
        if (timeSeconds == null || timeSeconds.isBlank()) {
            return null;
        }
        try {
            double seconds = Double.parseDouble(timeSeconds.trim());
            if (seconds < 0) {
                return null;
            }
            return Math.round(seconds * 1000.0);
        } catch (NumberFormatException ex) {
            return null;
        }
    }

    private record OnlineCompilerRequest(String compiler, String code, String input) {
    }

    private record OnlineCompilerResponse(
            @Nullable String output,
            @Nullable String error,
            @Nullable Integer exit_code,
            @Nullable String time,
            @Nullable String memory
    ) {
    }
}
