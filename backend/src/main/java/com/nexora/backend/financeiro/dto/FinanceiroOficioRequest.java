package com.nexora.backend.financeiro.dto;

import jakarta.validation.constraints.*;

public record FinanceiroOficioRequest(
    @NotBlank @Pattern(regexp = "CENTRAL|FINANCEIRO|OPERACIONAL|ADMINISTRADOR") String destinatario,
    @NotBlank @Size(max = 120) String assunto,
    @NotBlank @Size(max = 4000) String descricao) {}
