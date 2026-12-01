package com.alexandros.liveorder.service;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.messaging.simp.SimpMessagingTemplate;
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

    private static final String STORE_TOPIC = "/topic/store/orders";
    private static final String ORDER_TOPIC = "/topic/orders/";

    private final OrderRepository orderRepository;
    private final MenuItemRepository menuItemRepository;
    private final SimpMessagingTemplate messagingTemplate;

    public OrderService(OrderRepository orderRepository,
                        MenuItemRepository menuItemRepository,
                        SimpMessagingTemplate messagingTemplate) {
        this.orderRepository = orderRepository;
        this.menuItemRepository = menuItemRepository;
        this.messagingTemplate = messagingTemplate;
    }

    public OrderResponse createOrder(CreateOrderRequest request) {
        List<OrderItem> items = request.items().stream()
                .map(this::toOrderItem)
                .toList();

        BigDecimal total = items.stream()
                .map(item -> item.getPrice().multiply(BigDecimal.valueOf(item.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Order order = new Order(request.customerName(), request.address(), items, total);
        OrderResponse response = OrderResponse.from(orderRepository.save(order));

        messagingTemplate.convertAndSend(STORE_TOPIC, response);
        return response;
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
        OrderResponse response = OrderResponse.from(orderRepository.save(order));

        messagingTemplate.convertAndSend(ORDER_TOPIC + id, response);
        messagingTemplate.convertAndSend(STORE_TOPIC, response);
        return response;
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

