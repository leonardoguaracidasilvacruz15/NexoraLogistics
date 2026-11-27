package com.nexora.backend.motorista.servicos;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "nexo_motorista_servicos", schema = "nexora")
public class Servicos {

    // =========================================================
    // ID
    // =========================================================

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;


    // =========================================================
    // RELACIONAMENTOS
    // =========================================================

    @Column(name = "contratacao_id", nullable = false)
    private Long contratacaoId;

    @Column(name = "motorista_id")
    private Long motoristaId;


    // =========================================================
    // CONTROLE
    // =========================================================

    @Column(nullable = false)
    private String status;

    @Column(name = "liberado_em", nullable = false)
    private LocalDateTime liberadoEm;

    @Column(name = "aceito_em")
    private LocalDateTime aceitoEm;

    @Column(name = "atualizado_em", nullable = false)
    private LocalDateTime atualizadoEm;


    // =========================================================
    // GETTERS
    // =========================================================

    public Long getId() {
        return id;
    }

    public Long getContratacaoId() {
        return contratacaoId;
    }

    public Long getMotoristaId() {
        return motoristaId;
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


    // =========================================================
    // SETTERS
    // =========================================================

    public void setContratacaoId(Long contratacaoId) {
        this.contratacaoId = contratacaoId;
    }

    public void setMotoristaId(Long motoristaId) {
        this.motoristaId = motoristaId;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public void setLiberadoEm(LocalDateTime liberadoEm) {
        this.liberadoEm = liberadoEm;
    }

    public void setAceitoEm(LocalDateTime aceitoEm) {
        this.aceitoEm = aceitoEm;
    }

    public void setAtualizadoEm(LocalDateTime atualizadoEm) {
        this.atualizadoEm = atualizadoEm;
    }
}