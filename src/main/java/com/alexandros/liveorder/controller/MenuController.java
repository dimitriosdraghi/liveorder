package com.alexandros.liveorder.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.alexandros.liveorder.dto.MenuItemResponse;
import com.alexandros.liveorder.dto.UpdatePriceRequest;
import com.alexandros.liveorder.service.MenuService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/menu")
public class MenuController {

    private final MenuService menuService;

    public MenuController(MenuService menuService) {
        this.menuService = menuService;
    }

    @GetMapping
    public List<MenuItemResponse> getMenu() {
        return menuService.getMenu();
    }

    @PatchMapping("/{id}/price")
    public MenuItemResponse updatePrice(@PathVariable String id, @Valid @RequestBody UpdatePriceRequest request) {
        return menuService.updatePrice(id, request.price());
    }
}