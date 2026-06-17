package com.ecommerce.payment.service;

import com.ecommerce.payment.client.OrderClient;
import com.ecommerce.payment.dto.*;
import com.ecommerce.payment.entity.Payment;
import com.ecommerce.payment.entity.PaymentStatus;
import com.ecommerce.payment.event.PaymentSuccessEvent;
import com.ecommerce.payment.exception.BusinessException;
import com.ecommerce.payment.exception.ResourceNotFoundException;
import com.ecommerce.payment.mapper.PaymentMapper;
import com.ecommerce.payment.producer.PaymentEventProducer;
import com.ecommerce.payment.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final PaymentMapper paymentMapper;
    private final OrderClient orderClient;
    private final PaymentEventProducer paymentEventProducer;

    @Transactional
    public ApiResponse<PaymentDto> initiatePayment(InitiatePaymentRequest request, Long userId) {
        log.info("Initiating payment for orderId: {}, userId: {}", request.getOrderId(), userId);

        // Check if payment already exists for this order
        paymentRepository.findByOrderId(request.getOrderId())
                .ifPresent(p -> {
                    if (p.getStatus() == PaymentStatus.COMPLETED) {
                        throw new BusinessException("Payment already completed for this order");
                    }
                });

        // Create dummy Razorpay order
        String razorpayOrderId = "rzp_order_" + UUID.randomUUID().toString().replace("-", "").substring(0, 16);

        // Generate payment link
        String paymentLink = "https://razorpay.com/payment/" + razorpayOrderId;

        Payment payment = Payment.builder()
                .orderId(request.getOrderId())
                .userId(userId)
                .amount(request.getAmount())
                .status(PaymentStatus.PENDING)
                .paymentMethod(request.getPaymentMethod() != null ? request.getPaymentMethod() : "RAZORPAY")
                .razorpayOrderId(razorpayOrderId)
                .build();

        payment = paymentRepository.save(payment);

        PaymentDto paymentDto = paymentMapper.toPaymentDto(payment);
        paymentDto.setPaymentLink(paymentLink);

        log.info("Payment initiated: {}", payment.getPaymentReference());
        return ApiResponse.success("Payment initiated successfully", paymentDto);
    }

    @Transactional
    public ApiResponse<PaymentDto> verifyPayment(VerifyPaymentRequest request, Long userId) {
        log.info("Verifying payment for paymentId: {}", request.getPaymentId());

        Payment payment = paymentRepository.findById(request.getPaymentId())
                .orElseThrow(() -> new ResourceNotFoundException("Payment", "id", request.getPaymentId()));

        if (!payment.getUserId().equals(userId)) {
            throw new BusinessException("Payment does not belong to this user");
        }

        // Dummy verification (in production, verify Razorpay signature)
        payment.setStatus(PaymentStatus.COMPLETED);
        payment.setTransactionId(request.getTransactionId());
        payment.setRazorpayPaymentId(request.getRazorpayPaymentId());
        payment = paymentRepository.save(payment);

        // Update order payment status via Feign
        try {
            orderClient.updatePaymentStatus(payment.getOrderId(), "COMPLETED", payment.getId().toString());
            log.info("Order {} payment status updated to COMPLETED", payment.getOrderId());
        } catch (Exception e) {
            log.error("Failed to update order payment status: {}", e.getMessage());
        }

        // Publish payment success event to RabbitMQ
        PaymentSuccessEvent event = PaymentSuccessEvent.builder()
                .paymentReference(payment.getPaymentReference())
                .amount(payment.getAmount())
                .orderNumber(payment.getOrderId().toString())
                .email(String.valueOf(payment.getUserId()))
                .firstName("Customer")
                .eventType("PAYMENT_SUCCESS_EVENT")
                .build();
        paymentEventProducer.publishPaymentSuccessEvent(event);

        log.info("Payment verified: {}", payment.getPaymentReference());
        return ApiResponse.success("Payment verified successfully", paymentMapper.toPaymentDto(payment));
    }

    public ApiResponse<List<PaymentDto>> getPaymentHistory(Long userId) {
        List<Payment> payments = paymentRepository.findByUserIdOrderByCreatedAtDesc(userId);
        return ApiResponse.success("Payment history retrieved successfully", paymentMapper.toPaymentDtoList(payments));
    }

    public ApiResponse<List<PaymentDto>> getAllPayments(int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Payment> payments = paymentRepository.findAll(pageable);
        return ApiResponse.success("Payments retrieved successfully", paymentMapper.toPaymentDtoList(payments.getContent()));
    }

    public ApiResponse<PaymentDto> getPaymentByOrderId(Long orderId) {
        Payment payment = paymentRepository.findByOrderId(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment", "orderId", orderId));
        return ApiResponse.success("Payment retrieved successfully", paymentMapper.toPaymentDto(payment));
    }

    @Transactional
    public ApiResponse<PaymentDto> processRefund(Long paymentId, Long userId) {
        log.info("Processing refund for paymentId: {}", paymentId);

        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment", "id", paymentId));

        if (payment.getStatus() != PaymentStatus.COMPLETED) {
            throw new BusinessException("Only completed payments can be refunded");
        }

        payment.setStatus(PaymentStatus.REFUNDED);
        payment = paymentRepository.save(payment);

        // Update order payment status via Feign
        try {
            orderClient.updatePaymentStatus(payment.getOrderId(), "REFUNDED", payment.getId().toString());
        } catch (Exception e) {
            log.error("Failed to update order refund status: {}", e.getMessage());
        }

        log.info("Payment refunded: {}", payment.getPaymentReference());
        return ApiResponse.success("Payment refunded successfully", paymentMapper.toPaymentDto(payment));
    }
}
