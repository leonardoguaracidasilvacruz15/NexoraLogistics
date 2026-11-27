package com.nexora.backend.central.dto;

import jakarta.validation.constraints.*;

public final class CentralOcorrenciaRequest {
  private CentralOcorrenciaRequest() {}

  public record Resposta(@NotBlank @Size(max = 4000) String mensagem) {}

  public record Status(
      @NotBlank @Pattern(regexp = "CRITICO|ATENCAO|EM_ANDAMENTO|RESOLVIDO") String status) {}
}
