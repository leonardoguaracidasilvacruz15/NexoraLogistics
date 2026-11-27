package com.nexora.backend.motorista.servicos;

import com.nexora.backend.contratacao.Contratacao;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;


public class ViagemResponse {

    private Long servicoId;
    private Long contratacaoId;

    private String status;

    private LocalDateTime liberadoEm;
    private LocalDateTime aceitoEm;
    private LocalDateTime atualizadoEm;

    private String origemCep;
    private String origemLogradouro;
    private String origemNumero;
    private String origemComplemento;
    private String origemBairro;
    private String origemCidade;
    private String origemUf;

    private String destinoCep;
    private String destinoLogradouro;
    private String destinoNumero;
    private String destinoComplemento;
    private String destinoBairro;
    private String destinoCidade;
    private String destinoUf;

    private String tipoCarga;
    private String descricaoCarga;

    private BigDecimal pesoTotal;
    private Integer quantidadeVolumes;

    private BigDecimal comprimento;
    private BigDecimal largura;
    private BigDecimal altura;

    private LocalDate dataDesejada;
    private String periodoPreferencial;
    private String observacoes;


    // =========================================================
    // CONSTRUTOR
    // =========================================================

    public ViagemResponse(
            Servicos servico,
            Contratacao contratacao
    ) {

        this.servicoId =
                servico.getId();

        this.contratacaoId =
                contratacao.getId();

        this.status =
                servico.getStatus();

        this.liberadoEm =
                servico.getLiberadoEm();

        this.aceitoEm =
                servico.getAceitoEm();

        this.atualizadoEm =
                servico.getAtualizadoEm();


        // =====================================================
        // ORIGEM
        // =====================================================

        this.origemCep =
                contratacao.getOrigemCep();

        this.origemLogradouro =
                contratacao.getOrigemLogradouro();

        this.origemNumero =
                contratacao.getOrigemNumero();

        this.origemComplemento =
                contratacao.getOrigemComplemento();

        this.origemBairro =
                contratacao.getOrigemBairro();

        this.origemCidade =
                contratacao.getOrigemCidade();

        this.origemUf =
                contratacao.getOrigemUf();


        // =====================================================
        // DESTINO
        // =====================================================

        this.destinoCep =
                contratacao.getDestinoCep();

        this.destinoLogradouro =
                contratacao.getDestinoLogradouro();

        this.destinoNumero =
                contratacao.getDestinoNumero();

        this.destinoComplemento =
                contratacao.getDestinoComplemento();

        this.destinoBairro =
                contratacao.getDestinoBairro();

        this.destinoCidade =
                contratacao.getDestinoCidade();

        this.destinoUf =
                contratacao.getDestinoUf();


        // =====================================================
        // CARGA
        // =====================================================

        this.tipoCarga =
                contratacao.getTipoCarga();

        this.descricaoCarga =
                contratacao.getDescricaoCarga();

        this.pesoTotal =
                contratacao.getPesoTotal();

        this.quantidadeVolumes =
                contratacao.getQuantidadeVolumes();

        this.comprimento =
                contratacao.getComprimento();

        this.largura =
                contratacao.getLargura();

        this.altura =
                contratacao.getAltura();


        // =====================================================
        // TRANSPORTE
        // =====================================================

        this.dataDesejada =
                contratacao.getDataDesejada();

        this.periodoPreferencial =
                contratacao.getPeriodoPreferencial();

        this.observacoes =
                contratacao.getObservacoes();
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

    public LocalDateTime getLiberadoEm() {
        return liberadoEm;
    }

    public LocalDateTime getAceitoEm() {
        return aceitoEm;
    }

    public LocalDateTime getAtualizadoEm() {
        return atualizadoEm;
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

    public BigDecimal getComprimento() {
        return comprimento;
    }

    public BigDecimal getLargura() {
        return largura;
    }

    public BigDecimal getAltura() {
        return altura;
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