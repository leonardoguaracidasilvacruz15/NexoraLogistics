package com.nexora.backend.operacional.dto;

import com.nexora.backend.contratacao.Contratacao;
import com.nexora.backend.motorista.servicos.Servicos;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class OperacionalServicoResponse {

  // IDENTIFICAÇÃO
  private final Long servicoId;
  private final Long contratacaoId;
  private final Long clienteId;
  private final Long pedidoId;
  private final String pedidoNumero;

  // STATUS
  private final String statusServico;
  private final String statusContratacao;

  // ORIGEM
  private final String origemCep;
  private final String origemLogradouro;
  private final String origemNumero;
  private final String origemComplemento;
  private final String origemBairro;
  private final String origemCidade;
  private final String origemUf;

  // DESTINO
  private final String destinoCep;
  private final String destinoLogradouro;
  private final String destinoNumero;
  private final String destinoComplemento;
  private final String destinoBairro;
  private final String destinoCidade;
  private final String destinoUf;

  // CARGA
  private final String tipoCarga;
  private final String descricaoCarga;
  private final BigDecimal pesoTotal;
  private final Integer quantidadeVolumes;

  // TRANSPORTE
  private final LocalDate dataDesejada;
  private final String periodoPreferencial;
  private final String observacoes;

  // MOTORISTA
  private final Long motoristaId;
  private final String motoristaNome;
  private final String motoristaTelefone;
  private final String motoristaCategoriaCnh;

  // DATAS
  private final LocalDateTime liberadoEm;
  private final LocalDateTime aceitoEm;
  private final LocalDateTime atualizadoEm;

  // =========================================================
  // CONSTRUTOR
  // =========================================================

  public OperacionalServicoResponse(
      Servicos servico,
      Contratacao contratacao,
      Long pedidoId,
      String pedidoNumero,
      String motoristaNome,
      String motoristaTelefone,
      String motoristaCategoriaCnh) {

    this.servicoId = servico.getId();
    this.contratacaoId = contratacao.getId();
    this.clienteId = contratacao.getClienteId();

    this.pedidoId = pedidoId;
    this.pedidoNumero = pedidoNumero;

    this.statusServico = servico.getStatus();
    this.statusContratacao = contratacao.getStatus();

    this.origemCep = contratacao.getOrigemCep();
    this.origemLogradouro = contratacao.getOrigemLogradouro();
    this.origemNumero = contratacao.getOrigemNumero();
    this.origemComplemento = contratacao.getOrigemComplemento();
    this.origemBairro = contratacao.getOrigemBairro();
    this.origemCidade = contratacao.getOrigemCidade();
    this.origemUf = contratacao.getOrigemUf();

    this.destinoCep = contratacao.getDestinoCep();
    this.destinoLogradouro = contratacao.getDestinoLogradouro();
    this.destinoNumero = contratacao.getDestinoNumero();
    this.destinoComplemento = contratacao.getDestinoComplemento();
    this.destinoBairro = contratacao.getDestinoBairro();
    this.destinoCidade = contratacao.getDestinoCidade();
    this.destinoUf = contratacao.getDestinoUf();

    this.tipoCarga = contratacao.getTipoCarga();
    this.descricaoCarga = contratacao.getDescricaoCarga();
    this.pesoTotal = contratacao.getPesoTotal();
    this.quantidadeVolumes = contratacao.getQuantidadeVolumes();

    this.dataDesejada = contratacao.getDataDesejada();
    this.periodoPreferencial = contratacao.getPeriodoPreferencial();
    this.observacoes = contratacao.getObservacoes();

    this.motoristaId = servico.getMotoristaId();
    this.motoristaNome = motoristaNome;
    this.motoristaTelefone = motoristaTelefone;
    this.motoristaCategoriaCnh = motoristaCategoriaCnh;

    this.liberadoEm = servico.getLiberadoEm();
    this.aceitoEm = servico.getAceitoEm();
    this.atualizadoEm = servico.getAtualizadoEm();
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

  public Long getClienteId() {
    return clienteId;
  }

  public Long getPedidoId() {
    return pedidoId;
  }

  public String getPedidoNumero() {
    return pedidoNumero;
  }

  public String getStatusServico() {
    return statusServico;
  }

  public String getStatusContratacao() {
    return statusContratacao;
  }

  public String getOrigemCep() {
    return origemCep;
  }

  public String getOrigemLogradouro() {
    return origemLogradouro;
  }

  public String getOrigemNumero() {
    return origemNumero;
  }

  public String getOrigemComplemento() {
    return origemComplemento;
  }

  public String getOrigemBairro() {
    return origemBairro;
  }

  public String getOrigemCidade() {
    return origemCidade;
  }

  public String getOrigemUf() {
    return origemUf;
  }

  public String getDestinoCep() {
    return destinoCep;
  }

  public String getDestinoLogradouro() {
    return destinoLogradouro;
  }

  public String getDestinoNumero() {
    return destinoNumero;
  }

  public String getDestinoComplemento() {
    return destinoComplemento;
  }

  public String getDestinoBairro() {
    return destinoBairro;
  }

  public String getDestinoCidade() {
    return destinoCidade;
  }

  public String getDestinoUf() {
    return destinoUf;
  }

  public String getTipoCarga() {
    return tipoCarga;
  }

  public String getDescricaoCarga() {
    return descricaoCarga;
  }

  public BigDecimal getPesoTotal() {
    return pesoTotal;
  }

  public Integer getQuantidadeVolumes() {
    return quantidadeVolumes;
  }

  public LocalDate getDataDesejada() {
    return dataDesejada;
  }

  public String getPeriodoPreferencial() {
    return periodoPreferencial;
  }

  public String getObservacoes() {
    return observacoes;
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

  public String getMotoristaCategoriaCnh() {
    return motoristaCategoriaCnh;
  }

  public LocalDateTime getLiberadoEm() {
    return liberadoEm;
  }

  public LocalDateTime getAceitoEm() {
    return aceitoEm;
  }

  public LocalDateTime getAtualizadoEm() {
    return atualizadoEm;
  }
}
