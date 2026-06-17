package com.ecommerce.payment.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;

@FeignClient(name = "order-service", path = "/api/orders")
public interface OrderClient {

    @PutMapping("/{orderId}/payment-status")
    void updatePaymentStatus(@PathVariable("orderId") Long orderId,
                             @RequestParam("paymentStatus") String paymentStatus,
                             @RequestParam(value = "paymentId", required = false) String paymentId);
}
