package com.alexandros.liveorder.dto;

import com.alexandros.liveorder.model.OrderStatus;

import jakarta.validation.constraints.NotNull;

public record UpdateStatusRequest(@NotNull OrderStatus status) {
}
