package com.nexora.backend.rastreamento;

import java.time.LocalDateTime;

public class RastreamentoInternoResponse {
    private RotasPlanejadasService.Estado rota;
    public RotasPlanejadasService.Estado getRota(){return rota;}
    public void setRota(RotasPlanejadasService.Estado valor){rota=valor;}

    private Long id;

    private Long contratacaoId;

    private Long motoristaId;

    private Double latitude;

    private Double longitude;

    private Double velocidade;

    private String status;

    private LocalDateTime atualizadoEm;


    // =========================================================
    // CONSTRUTOR
    // =========================================================

    public RastreamentoInternoResponse(
            Rastreamento rastreamento
    ) {

        this.id =
                rastreamento.getId();

        this.contratacaoId =
                rastreamento.getContratacaoId();

        this.motoristaId =
                rastreamento.getMotoristaId();

        this.latitude =
                rastreamento.getLatitude();

        this.longitude =
                rastreamento.getLongitude();

        this.velocidade =
                rastreamento.getVelocidade();

        this.status =
                rastreamento.getStatus();

        this.atualizadoEm =
                rastreamento.getAtualizadoEm();
    }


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
}