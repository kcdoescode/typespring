package com.kcdoescode.typespring.execution.web;

import com.kcdoescode.typespring.execution.service.ExecutionRateLimiter;
import com.kcdoescode.typespring.execution.service.PracticeExecutionService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/practice")
public class PracticeExecutionController {

    private final PracticeExecutionService executionService;
    private final ExecutionRateLimiter rateLimiter;

    public PracticeExecutionController(
            PracticeExecutionService executionService,
            ExecutionRateLimiter rateLimiter
    ) {
        this.executionService = executionService;
        this.rateLimiter = rateLimiter;
    }

    @PostMapping("/run")
    public ExecutionResponse runCode(
            @Valid @RequestBody RunCodeRequest request,
            HttpServletRequest httpRequest
    ) {
        rateLimiter.checkAllowed(extractClientIp(httpRequest));
        return executionService.runCode(request);
    }

    private static String extractClientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            String firstHop = forwarded.split(",")[0].trim();
            if (!firstHop.isBlank()) {
                return firstHop;
            }
        }
        String remoteAddr = request.getRemoteAddr();
        return remoteAddr != null ? remoteAddr : "unknown";
    }
}
