package com.nexora.backend.financeiro.dto;

import java.time.LocalDateTime;

public class FinanceiroResponse {

  private Long contratacaoId;
  private String status;
  private String mensagem;
  private LocalDateTime atualizadoEm;

  // =========================================================
  // CONSTRUTOR
  // =========================================================

  public FinanceiroResponse(
      Long contratacaoId, String status, String mensagem, LocalDateTime atualizadoEm) {
    this.contratacaoId = contratacaoId;
    this.status = status;
    this.mensagem = mensagem;
    this.atualizadoEm = atualizadoEm;
  }

  // =========================================================
  // GETTERS
  // =========================================================

  public Long getContratacaoId() {
    return contratacaoId;
  }

  public String getStatus() {
    return status;
  }

  public String getMensagem() {
    return mensagem;
  }

  public LocalDateTime getAtualizadoEm() {
    return atualizadoEm;
  }
}
