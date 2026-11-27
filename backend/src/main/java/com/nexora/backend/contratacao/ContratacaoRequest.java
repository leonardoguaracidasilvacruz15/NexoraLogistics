package com.nexora.backend.contratacao;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;

public class ContratacaoRequest {

    // =========================================================
    // ORIGEM
    // =========================================================

    @NotBlank
    private String origemCep;

    @NotBlank
    private String origemLogradouro;

    @NotBlank
    private String origemNumero;

    private String origemComplemento;

    @NotBlank
    private String origemBairro;

    @NotBlank
    private String origemCidade;

    @NotBlank
    @Size(min = 2, max = 2)
    private String origemUf;


    // =========================================================
    // DESTINO
    // =========================================================

    @NotBlank
    private String destinoCep;

    @NotBlank
    private String destinoLogradouro;

    @NotBlank
    private String destinoNumero;

    private String destinoComplemento;

    @NotBlank
    private String destinoBairro;

    @NotBlank
    private String destinoCidade;

    @NotBlank
    @Size(min = 2, max = 2)
    private String destinoUf;


    // =========================================================
    // CARGA
    // =========================================================

    @NotBlank
    private String tipoCarga;

    @NotBlank
    private String descricaoCarga;

    @NotNull
    @DecimalMin(value = "0.01")
    private BigDecimal pesoTotal;

    @NotNull
    @Min(1)
    private Integer quantidadeVolumes;

    @DecimalMin(value = "0.0")
    private BigDecimal comprimento;

    @DecimalMin(value = "0.0")
    private BigDecimal largura;

    @DecimalMin(value = "0.0")
    private BigDecimal altura;


    // =========================================================
    // TRANSPORTE
    // =========================================================

    @NotNull
    private LocalDate dataDesejada;

    private String periodoPreferencial;

    @Size(max = 500)
    private String observacoes;


    // =========================================================
    // GETTERS
    // =========================================================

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