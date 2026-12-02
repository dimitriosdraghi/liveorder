package com.alexandros.liveorder.dto;

import java.io.Serializable;
import java.math.BigDecimal;

import com.alexandros.liveorder.model.MenuItem;

public record MenuItemResponse(String id, String name, String description, BigDecimal price)
        implements Serializable {

    public static MenuItemResponse from(MenuItem item) {
        return new MenuItemResponse(item.getId(), item.getName(), item.getDescription(), item.getPrice());
    }
}