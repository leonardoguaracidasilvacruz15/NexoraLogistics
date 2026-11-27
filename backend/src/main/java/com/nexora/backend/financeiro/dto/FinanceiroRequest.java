package com.nexora.backend.financeiro.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class FinanceiroRequest {

  @NotNull private Long contratacaoId;

  @NotBlank private String decisao;

  private String observacao;

  @jakarta.validation.constraints.DecimalMin("0.01")
  @jakarta.validation.constraints.Digits(integer = 12, fraction = 2)
  private java.math.BigDecimal valor;

  public java.math.BigDecimal getValor() { return valor; }
  public void setValor(java.math.BigDecimal valor) { this.valor = valor; }

  // =========================================================
  // GETTERS
  // =========================================================

  public Long getContratacaoId() {
    return contratacaoId;
  }

  public String getDecisao() {
    return decisao;
  }

  public String getObservacao() {
    return observacao;
  }

  // =========================================================
  // SETTERS
  // =========================================================

  public void setContratacaoId(Long contratacaoId) {
    this.contratacaoId = contratacaoId;
  }

  public void setDecisao(String decisao) {
    this.decisao = decisao;
  }

  public void setObservacao(String observacao) {
    this.observacao = observacao;
  }
}
