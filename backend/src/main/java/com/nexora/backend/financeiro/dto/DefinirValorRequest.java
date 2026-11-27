package com.nexora.backend.financeiro.dto;
import java.math.BigDecimal;
import jakarta.validation.constraints.*;
public record DefinirValorRequest(
    @NotNull @DecimalMin("0.01") @Digits(integer = 12, fraction = 2) BigDecimal valor) {}
