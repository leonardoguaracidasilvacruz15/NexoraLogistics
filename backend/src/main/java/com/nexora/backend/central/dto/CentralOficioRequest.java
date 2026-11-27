package com.nexora.backend.central.dto;

import jakarta.validation.constraints.*;

public record CentralOficioRequest(
    @NotBlank @Pattern(regexp = "CENTRAL|FINANCEIRO|OPERACIONAL|ADMINISTRADOR") String destinatario,
    @NotBlank @Size(max = 120) String assunto,
    @NotBlank @Size(max = 4000) String descricao) {}
