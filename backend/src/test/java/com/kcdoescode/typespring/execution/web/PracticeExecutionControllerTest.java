package com.kcdoescode.typespring.execution.web;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.kcdoescode.typespring.common.GlobalExceptionHandler;
import com.kcdoescode.typespring.common.ResourceNotFoundException;
import com.kcdoescode.typespring.execution.gateway.ExecutionUnavailableException;
import com.kcdoescode.typespring.execution.gateway.ExecutionUpstreamException;
import com.kcdoescode.typespring.execution.service.ExecutionRateLimiter;
import com.kcdoescode.typespring.execution.service.PracticeExecutionService;
import com.kcdoescode.typespring.execution.service.RateLimitExceededException;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(PracticeExecutionController.class)
@Import(GlobalExceptionHandler.class)
class PracticeExecutionControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private PracticeExecutionService executionService;

    @MockitoBean
    private ExecutionRateLimiter rateLimiter;

    @Test
    void runCodeReturnsOkExecutionResponseAndUsesForwardedIp() throws Exception {
        when(executionService.runCode(any(RunCodeRequest.class))).thenReturn(new ExecutionResponse(
                ExecutionStatus.PASSED,
                "Hello, World!\n",
                "",
                0,
                25L,
                1,
                1,
                List.of(new TestCaseResult("Expected output", true, "Hello, World!", "Hello, World!", "Passed.")),
                "All checks passed."
        ));

        mockMvc.perform(post("/api/v1/practice/run")
                        .header("X-Forwarded-For", "198.51.100.24, 10.0.0.1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "questionSlug": "hello-world",
                                  "code": "void main() { IO.println(\\"Hello, World!\\"); }"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.status").value("PASSED"))
                .andExpect(jsonPath("$.stdout").value("Hello, World!\n"))
                .andExpect(jsonPath("$.passedTests").value(1))
                .andExpect(jsonPath("$.totalTests").value(1));

        verify(rateLimiter).checkAllowed("198.51.100.24");
    }

    @Test
    void runCodeReturnsBadRequestProblemDetailWhenCodeBlank() throws Exception {
        mockMvc.perform(post("/api/v1/practice/run")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "questionSlug": "hello-world",
                                  "code": "   "
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.title").value("Validation failed"))
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.errors.code").exists());

        verifyNoInteractions(executionService);
    }

    @Test
    void runCodeReturnsNotFoundProblemDetailWhenSlugMissing() throws Exception {
        when(executionService.runCode(any(RunCodeRequest.class)))
                .thenThrow(new ResourceNotFoundException("Question not found: missing-drill"));

        mockMvc.perform(post("/api/v1/practice/run")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "questionSlug": "missing-drill",
                                  "code": "void main() {}"
                                }
                                """))
                .andExpect(status().isNotFound())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.title").value("Resource not found"))
                .andExpect(jsonPath("$.status").value(404));
    }

    @Test
    void runCodeReturnsTooManyRequestsProblemDetailWhenRateLimited() throws Exception {
        doThrow(new RateLimitExceededException("Rate limit exceeded: maximum 15 code runs per minute."))
                .when(rateLimiter).checkAllowed(any());

        mockMvc.perform(post("/api/v1/practice/run")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "questionSlug": "hello-world",
                                  "code": "void main() {}"
                                }
                                """))
                .andExpect(status().isTooManyRequests())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.title").value("Too many requests"))
                .andExpect(jsonPath("$.status").value(429));

        verifyNoInteractions(executionService);
    }

    @Test
    void runCodeReturnsServiceUnavailableAndBadGatewayForSandboxErrors() throws Exception {
        when(executionService.runCode(any(RunCodeRequest.class)))
                .thenThrow(new ExecutionUnavailableException("Code execution sandbox is not configured."))
                .thenThrow(new ExecutionUpstreamException("Code execution sandbox returned an error response."));

        mockMvc.perform(post("/api/v1/practice/run")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "questionSlug": "hello-world",
                                  "code": "void main() {}"
                                }
                                """))
                .andExpect(status().isServiceUnavailable())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.status").value(503));

        mockMvc.perform(post("/api/v1/practice/run")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "questionSlug": "hello-world",
                                  "code": "void main() {}"
                                }
                                """))
                .andExpect(status().isBadGateway())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.status").value(502));
    }
}
