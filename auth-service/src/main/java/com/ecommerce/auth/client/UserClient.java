package com.ecommerce.auth.client;

import com.ecommerce.auth.dto.ApiResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

import java.util.Map;

@FeignClient(name = "user-service", path = "/api/users")
public interface UserClient {

    @PostMapping("/profile")
    ApiResponse<Map<String, Object>> createProfile(@RequestBody Map<String, Object> profileData);

    @GetMapping("/profile/email/{email}")
    ApiResponse<Map<String, Object>> getProfileByEmail(@PathVariable("email") String email);
}
