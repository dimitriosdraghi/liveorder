package com.alexandros.liveorder.repository;

import java.util.List;

import org.springframework.data.mongodb.repository.MongoRepository;

import com.alexandros.liveorder.model.Order;

public interface OrderRepository extends MongoRepository<Order, String> {

    List<Order> findAllByOrderByCreatedAtDesc();
}
