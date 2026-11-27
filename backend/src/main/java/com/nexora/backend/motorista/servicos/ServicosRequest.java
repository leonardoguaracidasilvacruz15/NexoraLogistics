package com.nexora.backend.motorista.servicos;

import jakarta.validation.constraints.NotNull;

public class ServicosRequest {

    // =========================================================
    // CONTRATAÇÃO QUE O MOTORISTA DESEJA ACEITAR
    // =========================================================

    @NotNull(message = "Contratação é obrigatória")
    private Long contratacaoId;


    // =========================================================
    // GETTER
    // =========================================================

    public Long getContratacaoId() {
        return contratacaoId;
    }
}