package com.nexora.backend.rastreamento;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "nexo_rastreamento", schema = "nexora")
public class Rastreamento {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "contratacao_id", nullable = false)
    private Long contratacaoId;

    @Column(name = "motorista_id", nullable = false)
    private Long motoristaId;

    @Column(nullable = false)
    private Double latitude;

    @Column(nullable = false)
    private Double longitude;

    private Double velocidade;

    @Column(nullable = false)
    private String status;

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

    public Double getLatitude() {
        return latitude;
    }

    public Double getLongitude() {
        return longitude;
    }

    public Double getVelocidade() {
        return velocidade;
    }

    public String getStatus() {
        return status;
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

    public void setLatitude(Double latitude) {
        this.latitude = latitude;
    }

    public void setLongitude(Double longitude) {
        this.longitude = longitude;
    }

    public void setVelocidade(Double velocidade) {
        this.velocidade = velocidade;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public void setAtualizadoEm(LocalDateTime atualizadoEm) {
        this.atualizadoEm = atualizadoEm;
    }
}