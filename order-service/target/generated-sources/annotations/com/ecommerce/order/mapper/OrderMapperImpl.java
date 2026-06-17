package com.ecommerce.order.mapper;

import com.ecommerce.order.dto.OrderDto;
import com.ecommerce.order.dto.OrderItemDto;
import com.ecommerce.order.entity.Order;
import com.ecommerce.order.entity.OrderItem;
import java.util.ArrayList;
import java.util.List;
import javax.annotation.processing.Generated;
import org.springframework.stereotype.Component;

@Generated(
    value = "org.mapstruct.ap.MappingProcessor",
    date = "2026-06-15T10:13:32+0530",
    comments = "version: 1.6.3, compiler: javac, environment: Java 21.0.9 (Oracle Corporation)"
)
@Component
public class OrderMapperImpl implements OrderMapper {

    @Override
    public OrderDto toOrderDto(Order order) {
        if ( order == null ) {
            return null;
        }

        OrderDto.OrderDtoBuilder orderDto = OrderDto.builder();

        orderDto.id( order.getId() );
        orderDto.orderNumber( order.getOrderNumber() );
        orderDto.userId( order.getUserId() );
        orderDto.totalAmount( order.getTotalAmount() );
        orderDto.shippingAddress( order.getShippingAddress() );
        orderDto.billingAddress( order.getBillingAddress() );
        orderDto.paymentId( order.getPaymentId() );
        orderDto.createdAt( order.getCreatedAt() );
        orderDto.orderItems( toOrderItemDtoList( order.getOrderItems() ) );

        orderDto.paymentStatus( order.getPaymentStatus().name() );
        orderDto.orderStatus( order.getOrderStatus().name() );

        return orderDto.build();
    }

    @Override
    public List<OrderDto> toOrderDtoList(List<Order> orders) {
        if ( orders == null ) {
            return null;
        }

        List<OrderDto> list = new ArrayList<OrderDto>( orders.size() );
        for ( Order order : orders ) {
            list.add( toOrderDto( order ) );
        }

        return list;
    }

    @Override
    public OrderItemDto toOrderItemDto(OrderItem orderItem) {
        if ( orderItem == null ) {
            return null;
        }

        OrderItemDto.OrderItemDtoBuilder orderItemDto = OrderItemDto.builder();

        orderItemDto.id( orderItem.getId() );
        orderItemDto.productId( orderItem.getProductId() );
        orderItemDto.productName( orderItem.getProductName() );
        orderItemDto.quantity( orderItem.getQuantity() );
        orderItemDto.price( orderItem.getPrice() );
        orderItemDto.subtotal( orderItem.getSubtotal() );

        return orderItemDto.build();
    }

    @Override
    public List<OrderItemDto> toOrderItemDtoList(List<OrderItem> orderItems) {
        if ( orderItems == null ) {
            return null;
        }

        List<OrderItemDto> list = new ArrayList<OrderItemDto>( orderItems.size() );
        for ( OrderItem orderItem : orderItems ) {
            list.add( toOrderItemDto( orderItem ) );
        }

        return list;
    }
}
