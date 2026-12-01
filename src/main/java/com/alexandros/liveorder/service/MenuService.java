package com.alexandros.liveorder.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.alexandros.liveorder.dto.MenuItemResponse;
import com.alexandros.liveorder.repository.MenuItemRepository;

@Service
public class MenuService {

    private final MenuItemRepository menuItemRepository;

    public MenuService(MenuItemRepository menuItemRepository) {
        this.menuItemRepository = menuItemRepository;
    }

    public List<MenuItemResponse> getMenu() {
        return menuItemRepository.findAll()
                .stream()
                .map(MenuItemResponse::from)
                .toList();
    }
}
