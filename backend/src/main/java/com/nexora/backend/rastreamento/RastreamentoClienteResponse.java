package com.nexora.backend.rastreamento;

import java.time.LocalDateTime;

public class RastreamentoClienteResponse {

    private Long contratacaoId;

    private String status;

    private String localizacao;

    private LocalDateTime atualizadoEm;


    // =========================================================
    // CONSTRUTOR
    // =========================================================

    public RastreamentoClienteResponse(
            Rastreamento rastreamento,
            String localizacao
    ) {

        this.contratacaoId =
                rastreamento.getContratacaoId();

        this.status =
                rastreamento.getStatus();

        this.localizacao =
                localizacao;

        this.atualizadoEm =
                rastreamento.getAtualizadoEm();
    }


    // =========================================================
    // GETTERS
    // =========================================================

    public Long getContratacaoId() {
        return contratacaoId;
    }


    public String getStatus() {
        return status;
    }


    public String getLocalizacao() {
        return localizacao;
    }


    public LocalDateTime getAtualizadoEm() {
        return atualizadoEm;
    }
}