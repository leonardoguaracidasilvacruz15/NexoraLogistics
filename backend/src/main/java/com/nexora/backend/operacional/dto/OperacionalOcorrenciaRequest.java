package com.nexora.backend.operacional.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record OperacionalOcorrenciaRequest(
    @NotBlank(message = "O assunto é obrigatório.") @Size(max = 100) String assunto,
    @NotBlank(message = "A descrição é obrigatória.") @Size(max = 500) String descricao) {}
