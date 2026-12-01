package com.alexandros.liveorder.model;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;
import org.springframework.data.mongodb.core.mapping.FieldType;

@Document(collection = "orders")
public class Order {

    @Id
    private String id;

    private String customerName;

    private String address;

    private List<OrderItem> items;

    @Field(targetType = FieldType.DECIMAL128)
    private BigDecimal total;

    private OrderStatus status;

    private Instant createdAt;

    public Order() {
    }

    public Order(String customerName, String address, List<OrderItem> items, BigDecimal total) {
        this.customerName = customerName;
        this.address = address;
        this.items = items;
        this.total = total;
        this.status = OrderStatus.NEW;
        this.createdAt = Instant.now();
    }

    public String getId() {
        return id;
    }

    public String getCustomerName() {
        return customerName;
    }

    public String getAddress() {
        return address;
    }

    public List<OrderItem> getItems() {
        return items;
    }

    public BigDecimal getTotal() {
        return total;
    }

    public OrderStatus getStatus() {
        return status;
    }

    public void setStatus(OrderStatus status) {
        this.status = status;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
