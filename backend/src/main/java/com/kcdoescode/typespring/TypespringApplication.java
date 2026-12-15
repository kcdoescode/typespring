package com.kcdoescode.typespring;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class TypespringApplication {

	public static void main(String[] args) {
		SpringApplication.run(TypespringApplication.class, args);
	}

}
