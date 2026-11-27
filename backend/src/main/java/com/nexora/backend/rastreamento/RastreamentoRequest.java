package com.nexora.backend.rastreamento;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public class RastreamentoRequest {
    @jakarta.validation.constraints.DecimalMin("0") private Double precisaoMetros;
    public Double getPrecisaoMetros(){return precisaoMetros;}
    public void setPrecisaoMetros(Double valor){precisaoMetros=valor;}

    // =========================================================
    // LOCALIZAÇÃO
    // =========================================================

    @NotNull
    @Min(-90)
    @Max(90)
    private Double latitude;


    @NotNull
    @Min(-180)
    @Max(180)
    private Double longitude;


    // =========================================================
    // VELOCIDADE
    // =========================================================

    @jakarta.validation.constraints.DecimalMin("0")
    private Double velocidade;
    private Long servicoId;
    public Long getServicoId() { return servicoId; }
    public void setServicoId(Long servicoId) { this.servicoId = servicoId; }


    // =========================================================
    // GETTERS
    // =========================================================

    public Double getLatitude() {
        return latitude;
    }


    public Double getLongitude() {
        return longitude;
    }


    public Double getVelocidade() {
        return velocidade;
    }


    // =========================================================
    // SETTERS
    // =========================================================

    public void setLatitude(Double latitude) {
        this.latitude = latitude;
    }


    public void setLongitude(Double longitude) {
        this.longitude = longitude;
    }


    public void setVelocidade(Double velocidade) {
        this.velocidade = velocidade;
    }
}
