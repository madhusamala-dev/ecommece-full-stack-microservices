package com.ecommerce.gateway.config;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.info.Contact;
import io.swagger.v3.oas.annotations.info.Info;
import io.swagger.v3.oas.annotations.servers.Server;

@OpenAPIDefinition(
        info = @Info(
                title = "API Gateway",
                description = "Spring Cloud API Gateway with JWT validation, routing, and logging",
                version = "1.0.0",
                contact = @Contact(name = "E-Commerce Team", email = "support@ecommerce.com")
        ),
        servers = @Server(url = "http://localhost:8080", description = "Local")
)
public class OpenApiConfig {
}
