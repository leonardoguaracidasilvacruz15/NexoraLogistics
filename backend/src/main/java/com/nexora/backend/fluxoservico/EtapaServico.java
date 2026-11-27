package com.nexora.backend.fluxoservico;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "nexo_etapas_servico", schema = "nexora")
public class EtapaServico {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "contratacao_id", nullable = false)
    private Long contratacaoId;

    @Column(nullable = false)
    private String etapa;

    @Column(name = "assinatura", nullable = false, length = 64)
    private String assinatura;

    @Column(nullable = false)
    private String status;

    @Column(name = "criado_em", nullable = false)
    private LocalDateTime criadoEm;

    @Column(name = "consumido_em")
    private LocalDateTime consumidoEm;


    // =========================================================
    // GETTERS
    // =========================================================

    public Long getId() {
        return id;
    }

    public Long getContratacaoId() {
        return contratacaoId;
    }

    public String getEtapa() {
        return etapa;
    }

    public String getAssinatura() {
        return assinatura;
    }

    public String getStatus() {
        return status;
    }

    public LocalDateTime getCriadoEm() {
        return criadoEm;
    }

    public LocalDateTime getConsumidoEm() {
        return consumidoEm;
    }


    // =========================================================
    // SETTERS
    // =========================================================

    public void setContratacaoId(Long contratacaoId) {
        this.contratacaoId = contratacaoId;
    }

    public void setEtapa(String etapa) {
        this.etapa = etapa;
    }

    public void setAssinatura(String assinatura) {
        this.assinatura = assinatura;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public void setCriadoEm(LocalDateTime criadoEm) {
        this.criadoEm = criadoEm;
    }

    public void setConsumidoEm(LocalDateTime consumidoEm) {
        this.consumidoEm = consumidoEm;
    }
}