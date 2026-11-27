package com.nexora.backend.operacional.dto;

import com.nexora.backend.operacional.ComunicacaoSetor;
import java.time.LocalDateTime;

public record OperacionalSetorResponse(
    Long id,
    Long remetenteUsuarioId,
    String setorOrigem,
    String setorDestino,
    String assunto,
    String mensagem,
    LocalDateTime criadoEm) {

  public static OperacionalSetorResponse from(ComunicacaoSetor comunicacao) {
    return new OperacionalSetorResponse(
        comunicacao.getId(),
        comunicacao.getRemetenteUsuarioId(),
        comunicacao.getSetorOrigem(),
        comunicacao.getSetorDestino(),
        comunicacao.getAssunto(),
        comunicacao.getMensagem(),
        comunicacao.getCriadoEm());
  }
}
