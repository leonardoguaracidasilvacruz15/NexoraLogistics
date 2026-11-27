package com.nexora.backend.contratacao;

import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "nexo_contratar", schema = "nexora")
public class Contratacao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;


    // =========================================================
    // CLIENTE
    // =========================================================

    @Column(name = "cliente_id", nullable = false)
    private Long clienteId;


    // =========================================================
    // ORIGEM
    // =========================================================

    @Column(name = "origem_cep", nullable = false)
    private String origemCep;

    @Column(name = "origem_logradouro", nullable = false)
    private String origemLogradouro;

    @Column(name = "origem_numero", nullable = false)
    private String origemNumero;

    @Column(name = "origem_complemento")
    private String origemComplemento;

    @Column(name = "origem_bairro", nullable = false)
    private String origemBairro;

    @Column(name = "origem_cidade", nullable = false)
    private String origemCidade;

    @Column(name = "origem_uf", nullable = false)
    private String origemUf;


    // =========================================================
    // DESTINO
    // =========================================================

    @Column(name = "destino_cep", nullable = false)
    private String destinoCep;

    @Column(name = "destino_logradouro", nullable = false)
    private String destinoLogradouro;

    @Column(name = "destino_numero", nullable = false)
    private String destinoNumero;

    @Column(name = "destino_complemento")
    private String destinoComplemento;

    @Column(name = "destino_bairro", nullable = false)
    private String destinoBairro;

    @Column(name = "destino_cidade", nullable = false)
    private String destinoCidade;

    @Column(name = "destino_uf", nullable = false)
    private String destinoUf;


    // =========================================================
    // CARGA
    // =========================================================

    @Column(name = "tipo_carga", nullable = false)
    private String tipoCarga;

    @Column(name = "descricao_carga", nullable = false)
    private String descricaoCarga;

    @Column(name = "peso_total", nullable = false)
    private BigDecimal pesoTotal;

    @Column(name = "quantidade_volumes", nullable = false)
    private Integer quantidadeVolumes;

    private BigDecimal comprimento;

    private BigDecimal largura;

    private BigDecimal altura;


    // =========================================================
    // TRANSPORTE
    // =========================================================

    @Column(name = "data_desejada", nullable = false)
    private LocalDate dataDesejada;

    @Column(name = "periodo_preferencial")
    private String periodoPreferencial;

    private String observacoes;


    // =========================================================
    // CONTROLE
    // =========================================================

    private String status;
    @Column(name="estorno_status",length=30)
    private String estornoStatus;
    public String getEstornoStatus(){return estornoStatus;}
    public void setEstornoStatus(String status){this.estornoStatus=status;}

    @Column(name = "valor", precision = 14, scale = 2)
    private BigDecimal valor;

    @Column(name = "pagamento_confirmado_em")
    private LocalDateTime pagamentoConfirmadoEm;

    @Column(name = "pagamento_simulado")
    private Boolean pagamentoSimulado;

    public BigDecimal getValor() { return valor; }
    public void setValor(BigDecimal valor) { this.valor = valor; }
    public LocalDateTime getPagamentoConfirmadoEm() { return pagamentoConfirmadoEm; }
    public void setPagamentoConfirmadoEm(LocalDateTime data) { this.pagamentoConfirmadoEm = data; }
    public Boolean getPagamentoSimulado() { return pagamentoSimulado; }
    public void setPagamentoSimulado(Boolean simulado) { this.pagamentoSimulado = simulado; }

    @Column(name = "criado_em")
    private LocalDateTime criadoEm;

    @Column(name = "atualizado_em")
    private LocalDateTime atualizadoEm;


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


    // =========================================================
    // SETTERS
    // =========================================================

    public void setClienteId(Long clienteId) {
        this.clienteId = clienteId;
    }

    public void setOrigemCep(String origemCep) {
        this.origemCep = origemCep;
    }

    public void setOrigemLogradouro(String origemLogradouro) {
        this.origemLogradouro = origemLogradouro;
    }

    public void setOrigemNumero(String origemNumero) {
        this.origemNumero = origemNumero;
    }

    public void setOrigemComplemento(String origemComplemento) {
        this.origemComplemento = origemComplemento;
    }

    public void setOrigemBairro(String origemBairro) {
        this.origemBairro = origemBairro;
    }

    public void setOrigemCidade(String origemCidade) {
        this.origemCidade = origemCidade;
    }

    public void setOrigemUf(String origemUf) {
        this.origemUf = origemUf;
    }

    public void setDestinoCep(String destinoCep) {
        this.destinoCep = destinoCep;
    }

    public void setDestinoLogradouro(String destinoLogradouro) {
        this.destinoLogradouro = destinoLogradouro;
    }

    public void setDestinoNumero(String destinoNumero) {
        this.destinoNumero = destinoNumero;
    }

    public void setDestinoComplemento(String destinoComplemento) {
        this.destinoComplemento = destinoComplemento;
    }

    public void setDestinoBairro(String destinoBairro) {
        this.destinoBairro = destinoBairro;
    }

    public void setDestinoCidade(String destinoCidade) {
        this.destinoCidade = destinoCidade;
    }

    public void setDestinoUf(String destinoUf) {
        this.destinoUf = destinoUf;
    }

    public void setTipoCarga(String tipoCarga) {
        this.tipoCarga = tipoCarga;
    }

    public void setDescricaoCarga(String descricaoCarga) {
        this.descricaoCarga = descricaoCarga;
    }

    public void setPesoTotal(BigDecimal pesoTotal) {
        this.pesoTotal = pesoTotal;
    }

    public void setQuantidadeVolumes(Integer quantidadeVolumes) {
        this.quantidadeVolumes = quantidadeVolumes;
    }

    public void setComprimento(BigDecimal comprimento) {
        this.comprimento = comprimento;
    }

    public void setLargura(BigDecimal largura) {
        this.largura = largura;
    }

    public void setAltura(BigDecimal altura) {
        this.altura = altura;
    }

    public void setDataDesejada(LocalDate dataDesejada) {
        this.dataDesejada = dataDesejada;
    }

    public void setPeriodoPreferencial(String periodoPreferencial) {
        this.periodoPreferencial = periodoPreferencial;
    }

    public void setObservacoes(String observacoes) {
        this.observacoes = observacoes;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public void setCriadoEm(LocalDateTime criadoEm) {
        this.criadoEm = criadoEm;
    }

    public void setAtualizadoEm(LocalDateTime atualizadoEm) {
        this.atualizadoEm = atualizadoEm;
    }
}