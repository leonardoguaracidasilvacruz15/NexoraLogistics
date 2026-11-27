package com.nexora.backend.operacional.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;

public record OperacionalReboqueRequest(
    @NotBlank(message = "A placa é obrigatória.") String placa,
    @NotBlank(message = "O modelo é obrigatório.") String modelo,
    @NotNull(message = "A capacidade é obrigatória.")
        @Positive(message = "A capacidade deve ser positiva.")
        BigDecimal capacidadeKg) {}
