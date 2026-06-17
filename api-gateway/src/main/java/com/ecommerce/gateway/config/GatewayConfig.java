package com.ecommerce.gateway.config;

import com.ecommerce.gateway.filter.JwtValidationGatewayFilterFactory;
import com.ecommerce.gateway.filter.RequestLoggingGatewayFilterFactory;
import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.reactive.CorsWebFilter;
import org.springframework.web.cors.reactive.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
public class GatewayConfig {

    @Bean
    public CorsWebFilter corsWebFilter() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(List.of("http://localhost:3000"));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"));
        config.setAllowedHeaders(List.of("*"));
        config.setAllowCredentials(true);
        config.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return new CorsWebFilter(source);
    }

    @Bean
    public RouteLocator customRouteLocator(RouteLocatorBuilder builder,
                                            RequestLoggingGatewayFilterFactory requestLoggingFilter,
                                            JwtValidationGatewayFilterFactory jwtValidationFilter) {
        return builder.routes()
                .route("auth-service", r -> r.path("/api/auth/**")
                        .filters(f -> f.filter(requestLoggingFilter.apply(
                                new RequestLoggingGatewayFilterFactory.Config())))
                        .uri("lb://auth-service"))
                .route("user-service", r -> r.path("/api/users/**")
                        .filters(f -> f.filter(requestLoggingFilter.apply(
                                new RequestLoggingGatewayFilterFactory.Config()))
                                .filter(jwtValidationFilter.apply(
                                        new JwtValidationGatewayFilterFactory.Config())))
                        .uri("lb://user-service"))
                .route("product-service", r -> r.path("/api/products/**")
                        .filters(f -> f.filter(requestLoggingFilter.apply(
                                new RequestLoggingGatewayFilterFactory.Config())))
                        .uri("lb://product-service"))
                .route("order-service", r -> r.path("/api/orders/**")
                        .filters(f -> f.filter(requestLoggingFilter.apply(
                                new RequestLoggingGatewayFilterFactory.Config()))
                                .filter(jwtValidationFilter.apply(
                                        new JwtValidationGatewayFilterFactory.Config())))
                        .uri("lb://order-service"))
                .route("payment-service", r -> r.path("/api/payments/**")
                        .filters(f -> f.filter(requestLoggingFilter.apply(
                                new RequestLoggingGatewayFilterFactory.Config()))
                                .filter(jwtValidationFilter.apply(
                                        new JwtValidationGatewayFilterFactory.Config())))
                        .uri("lb://payment-service"))
                .route("notification-service", r -> r.path("/api/notifications/**")
                        .filters(f -> f.filter(requestLoggingFilter.apply(
                                new RequestLoggingGatewayFilterFactory.Config()))
                                .filter(jwtValidationFilter.apply(
                                        new JwtValidationGatewayFilterFactory.Config())))
                        .uri("lb://notification-service"))
                .build();
    }
}
