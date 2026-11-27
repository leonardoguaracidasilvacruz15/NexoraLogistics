package com.nexora.backend.operacional.dto;

import com.nexora.backend.operacional.Reboque;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public record OperacionalReboqueResponse(
    Long id,
    String placa,
    String modelo,
    BigDecimal capacidadeKg,
    String status,
    Long servicoId,
    LocalDateTime criadoEm,
    LocalDateTime atualizadoEm,
    String motoristaNome,
    String situacao) {

  public String getTipo() {
    return "REBOQUE";
  }

  public Integer getAno() {
    return null;
  }

  public String getSituacao() {
    return situacao;
  }

  public String getMotoristaNome() {
    return motoristaNome;
  }

  public LocalDateTime getUltimaAtualizacao() {
    return atualizadoEm;
  }

  public String getImagemUrl() {
    return null;
  }

  public OperacionalReboqueResponse comMotorista(String nome, String situacaoAtual) {
    return new OperacionalReboqueResponse(
        id,
        placa,
        modelo,
        capacidadeKg,
        status,
        servicoId,
        criadoEm,
        atualizadoEm,
        nome,
        situacaoAtual);
  }

  public static OperacionalReboqueResponse from(Reboque reboque) {

    return new OperacionalReboqueResponse(
        reboque.getId(),
        reboque.getPlaca(),
        reboque.getModelo(),
        reboque.getCapacidadeKg(),
        reboque.getStatus(),
        reboque.getServicoId(),
        reboque.getCriadoEm(),
        reboque.getAtualizadoEm(),
        null,
        "EM_OPERACAO".equals(reboque.getStatus())
            ? "EM_SERVICO"
            : "MANUTENCAO".equals(reboque.getStatus()) ? "INDISPONIVEL" : reboque.getStatus());
  }
}
