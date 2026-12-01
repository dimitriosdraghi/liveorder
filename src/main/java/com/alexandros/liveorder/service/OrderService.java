package com.alexandros.liveorder.service;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.stereotype.Service;

import com.alexandros.liveorder.dto.CreateOrderRequest;
import com.alexandros.liveorder.dto.OrderResponse;
import com.alexandros.liveorder.exception.NotFoundException;
import com.alexandros.liveorder.model.MenuItem;
import com.alexandros.liveorder.model.Order;
import com.alexandros.liveorder.model.OrderItem;
import com.alexandros.liveorder.model.OrderStatus;
import com.alexandros.liveorder.repository.MenuItemRepository;
import com.alexandros.liveorder.repository.OrderRepository;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final MenuItemRepository menuItemRepository;

    public OrderService(OrderRepository orderRepository, MenuItemRepository menuItemRepository) {
        this.orderRepository = orderRepository;
        this.menuItemRepository = menuItemRepository;
    }

    public OrderResponse createOrder(CreateOrderRequest request) {
        List<OrderItem> items = request.items().stream()
                .map(this::toOrderItem)
                .toList();

        BigDecimal total = items.stream()
                .map(item -> item.getPrice().multiply(BigDecimal.valueOf(item.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Order order = new Order(request.customerName(), request.address(), items, total);
        return OrderResponse.from(orderRepository.save(order));
    }

    public List<OrderResponse> getAllOrders() {
        return orderRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(OrderResponse::from)
                .toList();
    }

    public OrderResponse getOrder(String id) {
        return OrderResponse.from(findOrder(id));
    }

    public OrderResponse updateStatus(String id, OrderStatus status) {
        Order order = findOrder(id);
        order.setStatus(status);
        return OrderResponse.from(orderRepository.save(order));
    }

    private Order findOrder(String id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Order not found: " + id));
    }

    private OrderItem toOrderItem(CreateOrderRequest.Item requestItem) {
        MenuItem menuItem = menuItemRepository.findById(requestItem.menuItemId())
                .orElseThrow(() -> new NotFoundException("Menu item not found: " + requestItem.menuItemId()));

        return new OrderItem(menuItem.getId(), menuItem.getName(), menuItem.getPrice(), requestItem.quantity());
    }
}
