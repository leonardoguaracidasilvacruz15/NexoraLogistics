package com.nexora.backend.contratacao;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class ContratacaoResponse {

    private Long id;
    private Long clienteId;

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

    private String status;
    private String estornoStatus;
    public String getEstornoStatus(){return estornoStatus;}
    private BigDecimal valor;
    private LocalDateTime pagamentoConfirmadoEm;
    private Boolean pagamentoSimulado;

    public BigDecimal getValor() { return valor; }
    public LocalDateTime getPagamentoConfirmadoEm() { return pagamentoConfirmadoEm; }
    public Boolean getPagamentoSimulado() { return pagamentoSimulado; }

    private LocalDateTime criadoEm;
    private LocalDateTime atualizadoEm;


    // =========================================================
    // CONSTRUTOR
    // =========================================================

    public ContratacaoResponse(Contratacao contratacao) {

        this.id = contratacao.getId();
        this.clienteId = contratacao.getClienteId();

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

        this.comprimento = contratacao.getComprimento();
        this.largura = contratacao.getLargura();
        this.altura = contratacao.getAltura();

        this.dataDesejada = contratacao.getDataDesejada();
        this.periodoPreferencial = contratacao.getPeriodoPreferencial();
        this.observacoes = contratacao.getObservacoes();

        this.status = contratacao.getStatus();
    this.estornoStatus = contratacao.getEstornoStatus();
    this.valor = contratacao.getValor();
    this.pagamentoConfirmadoEm = contratacao.getPagamentoConfirmadoEm();
    this.pagamentoSimulado = contratacao.getPagamentoSimulado();

        this.criadoEm = contratacao.getCriadoEm();
        this.atualizadoEm = contratacao.getAtualizadoEm();
    }


    // =========================================================
    // GETTERS
    // =========================================================

    public Long getId() {
        return id;
    }

    public Long getClienteId() {
        return clienteId;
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