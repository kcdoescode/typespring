package com.kcdoescode.typespring.execution.gateway;

public interface CodeExecutionGateway {

    SandboxExecutionResult executeJava(String sourceCode, String stdin);
}
