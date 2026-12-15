package com.kcdoescode.typespring.execution.gateway;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.content;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.header;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.jsonPath;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withServerError;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

import com.kcdoescode.typespring.execution.config.ExecutionProperties;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

class OnlineCompilerGatewayTest {

    @Test
    void executeJavaThrowsUnavailableWhenApiKeyBlank() {
        ExecutionProperties props = new ExecutionProperties(
                "https://api.onlinecompiler.io",
                "",
                "openjdk-25",
                20,
                15
        );
        OnlineCompilerGateway gateway = new OnlineCompilerGateway(props);

        assertThatThrownBy(() -> gateway.executeJava("void main() {}", ""))
                .isInstanceOf(ExecutionUnavailableException.class)
                .hasMessage("Code execution sandbox is not configured.");
    }

    @Test
    void executeJavaPostsExpectedPayloadWithRawAuthorizationHeader() {
        ExecutionProperties props = new ExecutionProperties(
                "https://api.onlinecompiler.io",
                "secret-test-key",
                "openjdk-25",
                20,
                15
        );
        RestClient.Builder builder = RestClient.builder().baseUrl(props.baseUrl());
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        OnlineCompilerGateway gateway = new OnlineCompilerGateway(props, builder.build());

        server.expect(requestTo("https://api.onlinecompiler.io/api/run-code-sync/"))
                .andExpect(method(HttpMethod.POST))
                .andExpect(header(HttpHeaders.AUTHORIZATION, "secret-test-key"))
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.compiler").value("openjdk-25"))
                .andExpect(jsonPath("$.code").value("void main() { IO.println(\"Hi\"); }"))
                .andExpect(jsonPath("$.input").value(""))
                .andRespond(withSuccess(
                        """
                        {
                          "output": "Hi\\n",
                          "error": "",
                          "exit_code": 0,
                          "time": "0.042",
                          "memory": "8192"
                        }
                        """,
                        MediaType.APPLICATION_JSON
                ));

        SandboxExecutionResult result = gateway.executeJava("void main() { IO.println(\"Hi\"); }", "");

        assertThat(result.output()).isEqualTo("Hi\n");
        assertThat(result.error()).isEmpty();
        assertThat(result.exitCode()).isZero();
        assertThat(result.executionTimeMs()).isEqualTo(42L);
        assertThat(result.memory()).isEqualTo("8192");
        server.verify();
    }

    @Test
    void executeJavaMapsUpstreamHttpFailureWithoutLeakingApiKey() {
        ExecutionProperties props = new ExecutionProperties(
                "https://api.onlinecompiler.io",
                "super-secret-api-key",
                "openjdk-25",
                20,
                15
        );
        RestClient.Builder builder = RestClient.builder().baseUrl(props.baseUrl());
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        OnlineCompilerGateway gateway = new OnlineCompilerGateway(props, builder.build());

        server.expect(requestTo("https://api.onlinecompiler.io/api/run-code-sync/"))
                .andRespond(withServerError());

        assertThatThrownBy(() -> gateway.executeJava("void main() {}", ""))
                .isInstanceOf(ExecutionUpstreamException.class)
                .hasMessage("Code execution sandbox returned an error response.")
                .satisfies(ex -> assertThat(ex.getMessage()).doesNotContain("super-secret-api-key"));
        server.verify();
    }
}
