package com.nexora.backend.central.dto;

import jakarta.validation.constraints.*;

public record CentralMotoristaRespostaRequest(@NotBlank @Size(max = 4000) String mensagem) {}
