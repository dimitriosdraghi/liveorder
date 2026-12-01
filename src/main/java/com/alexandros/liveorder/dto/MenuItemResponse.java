package com.alexandros.liveorder.dto;

import java.math.BigDecimal;

import com.alexandros.liveorder.model.MenuItem;

public record MenuItemResponse(String id, String name, String description, BigDecimal price) {

    public static MenuItemResponse from(MenuItem item) {
        return new MenuItemResponse(item.getId(), item.getName(), item.getDescription(), item.getPrice());
    }
}
