package com.nexora.backend.financeiro.dto;

import com.nexora.backend.operacional.ComunicacaoSetor;
import java.time.LocalDateTime;

public record FinanceiroSetorResponse(
    Long id,
    Long remetenteUsuarioId,
    String setorOrigem,
    String setorDestino,
    String assunto,
    String mensagem,
    LocalDateTime criadoEm) {

  public static FinanceiroSetorResponse from(ComunicacaoSetor comunicacao) {
    return new FinanceiroSetorResponse(
        comunicacao.getId(),
        comunicacao.getRemetenteUsuarioId(),
        comunicacao.getSetorOrigem(),
        comunicacao.getSetorDestino(),
        comunicacao.getAssunto(),
        comunicacao.getMensagem(),
        comunicacao.getCriadoEm());
  }
}
