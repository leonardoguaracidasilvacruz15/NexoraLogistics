
package com.nexora.backend.operacional;

import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "nexo_reboques", schema = "nexora")
public class Reboque {

    // =========================================================
    // IDENTIFICAÇÃO
    // =========================================================

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 10)
    private String placa;

    @Column(nullable = false, length = 100)
    private String modelo;

    @Column(name = "capacidade_kg", precision = 12, scale = 2)
    private BigDecimal capacidadeKg;

    // =========================================================
    // SITUAÇÃO DO REBOQUE
    // =========================================================

    @Column(nullable = false, length = 30)
    private String status;

    // =========================================================
    // VÍNCULO COM SERVIÇO
    // =========================================================

    @Column(name = "servico_id", unique = true)
    private Long servicoId;

    // =========================================================
    // CONTROLE
    // =========================================================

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

    public String getPlaca() {
        return placa;
    }

    public String getModelo() {
        return modelo;
    }

    public BigDecimal getCapacidadeKg() {
        return capacidadeKg;
    }

    public String getStatus() {
        return status;
    }

    public Long getServicoId() {
        return servicoId;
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

    public void setPlaca(String placa) {
        this.placa = placa;
    }

    public void setModelo(String modelo) {
        this.modelo = modelo;
    }

    public void setCapacidadeKg(BigDecimal capacidadeKg) {
        this.capacidadeKg = capacidadeKg;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public void setServicoId(Long servicoId) {
        this.servicoId = servicoId;
    }

    public void setCriadoEm(LocalDateTime criadoEm) {
        this.criadoEm = criadoEm;
    }

    public void setAtualizadoEm(LocalDateTime atualizadoEm) {
        this.atualizadoEm = atualizadoEm;
    }
}
