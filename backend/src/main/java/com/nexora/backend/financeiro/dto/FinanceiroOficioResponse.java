package com.nexora.backend.financeiro.dto;

import com.nexora.backend.compartilhado.oficio.Oficio;
import java.time.LocalDateTime;

public record FinanceiroOficioResponse(
    Long id,
    String protocolo,
    String destinatario,
    String remetente,
    String assunto,
    String descricao,
    LocalDateTime dataEnvio,
    String status,
    boolean temAnexo,
    String nomeArquivo) {
  public static FinanceiroOficioResponse from(Oficio o) {
    return new FinanceiroOficioResponse(
        o.getId(),
        "OF-" + o.getId(),
        o.getDestinatario(),
        o.getRemetente(),
        o.getAssunto(),
        o.getDescricao(),
        o.getDataEnvio(),
        o.getStatus(),
        o.getNomeArquivo() != null,
        o.getNomeArquivo());
  }
}
