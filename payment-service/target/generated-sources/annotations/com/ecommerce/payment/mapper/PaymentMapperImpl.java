package com.ecommerce.payment.mapper;

import com.ecommerce.payment.dto.PaymentDto;
import com.ecommerce.payment.entity.Payment;
import java.util.ArrayList;
import java.util.List;
import javax.annotation.processing.Generated;
import org.springframework.stereotype.Component;

@Generated(
    value = "org.mapstruct.ap.MappingProcessor",
    date = "2026-06-15T10:13:35+0530",
    comments = "version: 1.6.3, compiler: javac, environment: Java 21.0.9 (Oracle Corporation)"
)
@Component
public class PaymentMapperImpl implements PaymentMapper {

    @Override
    public PaymentDto toPaymentDto(Payment payment) {
        if ( payment == null ) {
            return null;
        }

        PaymentDto.PaymentDtoBuilder paymentDto = PaymentDto.builder();

        paymentDto.id( payment.getId() );
        paymentDto.orderId( payment.getOrderId() );
        paymentDto.userId( payment.getUserId() );
        paymentDto.paymentReference( payment.getPaymentReference() );
        paymentDto.amount( payment.getAmount() );
        paymentDto.paymentMethod( payment.getPaymentMethod() );
        paymentDto.transactionId( payment.getTransactionId() );
        paymentDto.razorpayOrderId( payment.getRazorpayOrderId() );
        paymentDto.razorpayPaymentId( payment.getRazorpayPaymentId() );
        paymentDto.createdAt( payment.getCreatedAt() );

        paymentDto.status( payment.getStatus().name() );

        return paymentDto.build();
    }

    @Override
    public List<PaymentDto> toPaymentDtoList(List<Payment> payments) {
        if ( payments == null ) {
            return null;
        }

        List<PaymentDto> list = new ArrayList<PaymentDto>( payments.size() );
        for ( Payment payment : payments ) {
            list.add( toPaymentDto( payment ) );
        }

        return list;
    }
}
