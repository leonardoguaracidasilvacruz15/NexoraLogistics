package com.nexora.backend.central.dto;

import com.nexora.backend.operacional.ComunicacaoSetor;
import java.time.LocalDateTime;

public record CentralSetorResponse(
    Long id,
    Long remetenteUsuarioId,
    String setorOrigem,
    String setorDestino,
    String assunto,
    String mensagem,
    LocalDateTime criadoEm) {

  public static CentralSetorResponse from(ComunicacaoSetor comunicacao) {
    return new CentralSetorResponse(
        comunicacao.getId(),
        comunicacao.getRemetenteUsuarioId(),
        comunicacao.getSetorOrigem(),
        comunicacao.getSetorDestino(),
        comunicacao.getAssunto(),
        comunicacao.getMensagem(),
        comunicacao.getCriadoEm());
  }
}
