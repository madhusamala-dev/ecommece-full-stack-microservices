package com.ecommerce.payment.producer;

import com.ecommerce.payment.event.PaymentSuccessEvent;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class PaymentEventProducer {

    private final RabbitTemplate rabbitTemplate;

    @Value("${rabbitmq.exchange:notification.exchange}")
    private String exchange;

    public void publishPaymentSuccessEvent(PaymentSuccessEvent event) {
        log.info("Publishing Payment Success event: {}", event.getPaymentReference());
        rabbitTemplate.convertAndSend(exchange, "payment.success", event);
    }
}
