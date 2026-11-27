package com.nexora.backend.operacional.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record OperacionalSetorRequest(
    @NotBlank(message = "O setor de destino é obrigatório.") String setorDestino,
    @NotBlank(message = "O assunto é obrigatório.") @Size(max = 120) String assunto,
    @NotBlank(message = "A mensagem é obrigatória.") @Size(max = 2000) String mensagem) {}
