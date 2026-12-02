package com.alexandros.liveorder.service;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import com.alexandros.liveorder.dto.MenuItemResponse;
import com.alexandros.liveorder.exception.NotFoundException;
import com.alexandros.liveorder.model.MenuItem;
import com.alexandros.liveorder.repository.MenuItemRepository;

@Service
public class MenuService {

    private static final Logger log = LoggerFactory.getLogger(MenuService.class);

    private final MenuItemRepository menuItemRepository;

    public MenuService(MenuItemRepository menuItemRepository) {
        this.menuItemRepository = menuItemRepository;
    }

    @Cacheable("menu")
    public List<MenuItemResponse> getMenu() {
        log.info("Loading menu from MongoDB");

        List<MenuItemResponse> menu = menuItemRepository.findAll()
                .stream()
                .map(MenuItemResponse::from)
                .toList();

        return new ArrayList<>(menu);
    }

    @CacheEvict(value = "menu", allEntries = true)
    public MenuItemResponse updatePrice(String id, BigDecimal price) {
        MenuItem item = menuItemRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Menu item not found: " + id));

        item.setPrice(price);
        return MenuItemResponse.from(menuItemRepository.save(item));
    }
}