package com.nexora.backend.central.dto;

import jakarta.validation.constraints.*;

public record CentralClienteRespostaRequest(@NotBlank @Size(max = 4000) String mensagem) {}
