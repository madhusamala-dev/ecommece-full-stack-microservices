package com.ecommerce.gateway.filter;

import lombok.extern.slf4j.Slf4j;
import org.springframework.cloud.gateway.filter.GatewayFilter;
import org.springframework.cloud.gateway.filter.factory.AbstractGatewayFilterFactory;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.stereotype.Component;
import reactor.core.publisher.Mono;

import java.util.UUID;

@Slf4j
@Component
public class RequestLoggingGatewayFilterFactory
        extends AbstractGatewayFilterFactory<RequestLoggingGatewayFilterFactory.Config> {

    public RequestLoggingGatewayFilterFactory() {
        super(Config.class);
    }

    @Override
    public GatewayFilter apply(Config config) {
        return (exchange, chain) -> {
            ServerHttpRequest request = exchange.getRequest();
            String correlationId = request.getHeaders()
                    .getFirst("X-Correlation-Id");
            if (correlationId == null || correlationId.isEmpty()) {
                correlationId = UUID.randomUUID().toString();
            }
            final String finalCorrelationId = correlationId;

            ServerHttpRequest modifiedRequest = request.mutate()
                    .header("X-Correlation-Id", correlationId)
                    .build();

            log.info("[{}] {} {} -> Pre-filter: Request received",
                    finalCorrelationId,
                    modifiedRequest.getMethod(),
                    modifiedRequest.getURI().getPath());

            long startTime = System.currentTimeMillis();

            return chain.filter(exchange.mutate().request(modifiedRequest).build())
                    .then(Mono.fromRunnable(() -> {
                        long executionTime = System.currentTimeMillis() - startTime;
                        log.info("[{}] {} {} -> Post-filter: Status={}, Time={}ms",
                                finalCorrelationId,
                                modifiedRequest.getMethod(),
                                modifiedRequest.getURI().getPath(),
                                exchange.getResponse().getStatusCode(),
                                executionTime);
                    }));
        };
    }

    public static class Config {
        // Configuration properties if needed
    }
}
