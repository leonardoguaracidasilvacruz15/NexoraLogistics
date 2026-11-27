package com.nexora.backend.pedidos;

import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "nexo_pedidos", schema = "nexora")
public class Pedido {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "cliente_id", nullable = false)
    private Long clienteId;

    @Column(name = "contratacao_id", nullable = false)
    private Long contratacaoId;

    @Column(name = "numero", nullable = false, unique = true)
    private String numero;

    @Column(name = "data_solicitacao", nullable = false)
    private LocalDateTime dataSolicitacao;

    @Column(name = "status", nullable = false)
    private String status;

    @Column(name = "data_coleta")
    private LocalDate dataColeta;

    @Column(name = "data_entrega")
    private LocalDate dataEntrega;

    @Column(name = "valor")
    private BigDecimal valor;

    @Column(name = "criado_em", nullable = false)
    private LocalDateTime criadoEm;

    @Column(name = "atualizado_em", nullable = false)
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

    public Long getContratacaoId() {
        return contratacaoId;
    }

    public String getNumero() {
        return numero;
    }

    public LocalDateTime getDataSolicitacao() {
        return dataSolicitacao;
    }

    public String getStatus() {
        return status;
    }

    public LocalDate getDataColeta() {
        return dataColeta;
    }

    public LocalDate getDataEntrega() {
        return dataEntrega;
    }

    public BigDecimal getValor() {
        return valor;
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

    public void setContratacaoId(Long contratacaoId) {
        this.contratacaoId = contratacaoId;
    }

    public void setNumero(String numero) {
        this.numero = numero;
    }

    public void setDataSolicitacao(LocalDateTime dataSolicitacao) {
        this.dataSolicitacao = dataSolicitacao;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public void setDataColeta(LocalDate dataColeta) {
        this.dataColeta = dataColeta;
    }

    public void setDataEntrega(LocalDate dataEntrega) {
        this.dataEntrega = dataEntrega;
    }

    public void setValor(BigDecimal valor) {
        this.valor = valor;
    }

    public void setCriadoEm(LocalDateTime criadoEm) {
        this.criadoEm = criadoEm;
    }

    public void setAtualizadoEm(LocalDateTime atualizadoEm) {
        this.atualizadoEm = atualizadoEm;
    }
}