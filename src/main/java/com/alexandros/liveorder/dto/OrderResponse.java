package com.alexandros.liveorder.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

import com.alexandros.liveorder.model.Order;
import com.alexandros.liveorder.model.OrderStatus;

public record OrderResponse(
        String id,
        String customerName,
        String address,
        List<Item> items,
        BigDecimal total,
        OrderStatus status,
        Instant createdAt) {

    public record Item(String name, BigDecimal price, int quantity) {
    }

    public static OrderResponse from(Order order) {
        List<Item> items = order.getItems().stream()
                .map(item -> new Item(item.getName(), item.getPrice(), item.getQuantity()))
                .toList();

        return new OrderResponse(
                order.getId(),
                order.getCustomerName(),
                order.getAddress(),
                items,
                order.getTotal(),
                order.getStatus(),
                order.getCreatedAt());
    }
}
