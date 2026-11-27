package com.nexora.backend.operacional.dto;

import com.nexora.backend.motorista.servicos.Servicos;
import com.nexora.backend.rastreamento.Rastreamento;
import java.time.LocalDateTime;

public class OperacionalMonitoramentoResponse {
  private com.nexora.backend.rastreamento.RotasPlanejadasService.Estado rota;
  public com.nexora.backend.rastreamento.RotasPlanejadasService.Estado getRota(){return rota;}
  public void setRota(com.nexora.backend.rastreamento.RotasPlanejadasService.Estado valor){rota=valor;}

  // SERVIÇO
  private final Long servicoId;
  private final Long contratacaoId;
  private final String statusServico;

  // MOTORISTA
  private final Long motoristaId;
  private final String motoristaNome;
  private final String motoristaTelefone;

  // LOCALIZAÇÃO
  private final Double latitude;
  private final Double longitude;
  private final Double velocidade;
  private final String statusRastreamento;
  private final LocalDateTime localizacaoAtualizadaEm;

  // CONTROLE
  private final boolean localizacaoDisponivel;
  private final boolean localizacaoRecente;

  // =========================================================
  // CONSTRUTOR
  // =========================================================

  public OperacionalMonitoramentoResponse(
      Servicos servico,
      String motoristaNome,
      String motoristaTelefone,
      Rastreamento rastreamento,
      boolean localizacaoRecente) {

    this.servicoId = servico.getId();
    this.contratacaoId = servico.getContratacaoId();
    this.statusServico = servico.getStatus();

    this.motoristaId = servico.getMotoristaId();
    this.motoristaNome = motoristaNome;
    this.motoristaTelefone = motoristaTelefone;

    this.localizacaoDisponivel = rastreamento != null;

    this.localizacaoRecente = rastreamento != null && localizacaoRecente;

    if (rastreamento != null) {

      this.latitude = rastreamento.getLatitude();
      this.longitude = rastreamento.getLongitude();
      this.velocidade = rastreamento.getVelocidade();

      this.statusRastreamento = rastreamento.getStatus();

      this.localizacaoAtualizadaEm = rastreamento.getAtualizadoEm();

    } else {

      this.latitude = null;
      this.longitude = null;
      this.velocidade = null;
      this.statusRastreamento = null;
      this.localizacaoAtualizadaEm = null;
    }
  }

  // =========================================================
  // GETTERS
  // =========================================================

  public Long getServicoId() {
    return servicoId;
  }

  public Long getContratacaoId() {
    return contratacaoId;
  }

  public String getStatusServico() {
    return statusServico;
  }

  public Long getMotoristaId() {
    return motoristaId;
  }

  public String getMotoristaNome() {
    return motoristaNome;
  }

  public String getMotoristaTelefone() {
    return motoristaTelefone;
  }

  public Double getLatitude() {
    return latitude;
  }

  public Double getLongitude() {
    return longitude;
  }

  public Double getVelocidade() {
    return velocidade;
  }

  public String getStatusRastreamento() {
    return statusRastreamento;
  }

  public LocalDateTime getLocalizacaoAtualizadaEm() {
    return localizacaoAtualizadaEm;
  }

  public boolean isLocalizacaoDisponivel() {
    return localizacaoDisponivel;
  }

  public boolean isLocalizacaoRecente() {
    return localizacaoRecente;
  }
}
