package com.alexandros.liveorder.dto;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;

public record CreateOrderRequest(
        @NotBlank @Size(max = 50) String customerName,
        @NotBlank @Size(max = 200) String address,
        @NotEmpty List<@Valid Item> items) {

    public record Item(
            @NotBlank String menuItemId,
            @Min(1) @Max(20) int quantity) {
    }
}
