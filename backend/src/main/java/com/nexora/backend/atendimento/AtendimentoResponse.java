package com.nexora.backend.atendimento;

import java.time.LocalDateTime;

public class AtendimentoResponse {

  private Long id;
  private String respostaCentral;

  public String getRespostaCentral() {
    return respostaCentral;
  }

  public void setRespostaCentral(String resposta) {
    this.respostaCentral = resposta;
  }

  private String tipo;

  private String assunto;

  private String descricao;

  private String arquivoUrl;

  private String status;

  private LocalDateTime criadoEm;

  private LocalDateTime atualizadoEm;

  // =========================================================
  // CONSTRUTOR
  // =========================================================

  public AtendimentoResponse(Atendimento atendimento) {

    this.id = atendimento.getId();

    this.tipo = atendimento.getTipo();

    this.assunto = atendimento.getAssunto();

    this.descricao = atendimento.getDescricao();

    this.arquivoUrl = atendimento.getArquivoUrl();

    this.status = atendimento.getStatus();

    this.criadoEm = atendimento.getCriadoEm();

    this.atualizadoEm = atendimento.getAtualizadoEm();
  }

  // =========================================================
  // GETTERS
  // =========================================================

  public Long getId() {
    return id;
  }

  public String getTipo() {
    return tipo;
  }

  public String getAssunto() {
    return assunto;
  }

  public String getDescricao() {
    return descricao;
  }

  public String getArquivoUrl() {
    return arquivoUrl;
  }

  public String getStatus() {
    return status;
  }

  public LocalDateTime getCriadoEm() {
    return criadoEm;
  }

  public LocalDateTime getAtualizadoEm() {
    return atualizadoEm;
  }
}
