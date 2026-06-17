package com.ecommerce.payment.mapper;

import com.ecommerce.payment.dto.PaymentDto;
import com.ecommerce.payment.entity.Payment;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(componentModel = "spring")
public interface PaymentMapper {

    @Mapping(target = "status", expression = "java(payment.getStatus().name())")
    PaymentDto toPaymentDto(Payment payment);

    List<PaymentDto> toPaymentDtoList(List<Payment> payments);
}
