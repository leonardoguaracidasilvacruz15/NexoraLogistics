package com.nexora.backend.motorista.servicos;

import com.nexora.backend.contratacao.Contratacao;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class ServicosResponse {

    // =========================================================
    // SERVIÇO
    // =========================================================

    private Long servicoId;
    private Long contratacaoId;
    private String status;
    private LocalDateTime aceitoEm;

    // =========================================================
    // ORIGEM
    // =========================================================

    private String origemCidade;
    private String origemUf;

    // =========================================================
    // DESTINO
    // =========================================================

    private String destinoCidade;
    private String destinoUf;

    // =========================================================
    // CARGA
    // =========================================================

    private String tipoCarga;
    private String descricaoCarga;
    private BigDecimal pesoTotal;
    private Integer quantidadeVolumes;

    // =========================================================
    // TRANSPORTE
    // =========================================================

    private LocalDate dataDesejada;
    private String periodoPreferencial;
    private String observacoes;

    // =========================================================
    // CONSTRUTOR - SERVIÇO DISPONÍVEL
    // =========================================================

    public ServicosResponse(Contratacao contratacao) {

        this.servicoId = null;
        this.contratacaoId = contratacao.getId();

        this.status = contratacao.getStatus();
        this.aceitoEm = null;

        this.origemCidade = contratacao.getOrigemCidade();
        this.origemUf = contratacao.getOrigemUf();

        this.destinoCidade = contratacao.getDestinoCidade();
        this.destinoUf = contratacao.getDestinoUf();

        this.tipoCarga = contratacao.getTipoCarga();
        this.descricaoCarga = contratacao.getDescricaoCarga();
        this.pesoTotal = contratacao.getPesoTotal();
        this.quantidadeVolumes = contratacao.getQuantidadeVolumes();

        this.dataDesejada = contratacao.getDataDesejada();
        this.periodoPreferencial = contratacao.getPeriodoPreferencial();
        this.observacoes = contratacao.getObservacoes();
    }
    // =========================================================
    // CONSTRUTOR
    // =========================================================

    public ServicosResponse(
            Servicos servico,
            Contratacao contratacao) {

        this.servicoId = servico.getId();
        this.contratacaoId = contratacao.getId();

        this.status = servico.getStatus();
        this.aceitoEm = servico.getAceitoEm();

        this.origemCidade = contratacao.getOrigemCidade();
        this.origemUf = contratacao.getOrigemUf();

        this.destinoCidade = contratacao.getDestinoCidade();
        this.destinoUf = contratacao.getDestinoUf();

        this.tipoCarga = contratacao.getTipoCarga();
        this.descricaoCarga = contratacao.getDescricaoCarga();
        this.pesoTotal = contratacao.getPesoTotal();
        this.quantidadeVolumes = contratacao.getQuantidadeVolumes();

        this.dataDesejada = contratacao.getDataDesejada();
        this.periodoPreferencial = contratacao.getPeriodoPreferencial();
        this.observacoes = contratacao.getObservacoes();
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

    public String getStatus() {
        return status;
    }

    public LocalDateTime getAceitoEm() {
        return aceitoEm;
    }

    public String getOrigemCidade() {
        return origemCidade;
    }

    public String getOrigemUf() {
        return origemUf;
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
}