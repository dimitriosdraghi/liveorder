package com.alexandros.liveorder.repository;

import org.springframework.data.mongodb.repository.MongoRepository;

import com.alexandros.liveorder.model.MenuItem;

public interface MenuItemRepository extends MongoRepository<MenuItem, String> {
}