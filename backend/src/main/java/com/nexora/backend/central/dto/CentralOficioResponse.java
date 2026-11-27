package com.nexora.backend.central.dto;

import com.nexora.backend.compartilhado.oficio.Oficio;
import java.time.LocalDateTime;

public record CentralOficioResponse(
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
  public static CentralOficioResponse from(Oficio o) {
    return new CentralOficioResponse(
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
