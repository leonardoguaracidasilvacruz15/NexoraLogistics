package com.nexora.backend.operacional.dto;

import jakarta.validation.constraints.*;

public final class OperacionalOcorrenciaAcaoRequest {
  private OperacionalOcorrenciaAcaoRequest() {}

  public record Resposta(@NotBlank @Size(max = 4000) String mensagem) {}

  public record Status(
      @NotBlank @Pattern(regexp = "CRITICO|ATENCAO|EM_ANDAMENTO|RESOLVIDO|ABERTA|RESOLVIDA")
          String status) {}
}
