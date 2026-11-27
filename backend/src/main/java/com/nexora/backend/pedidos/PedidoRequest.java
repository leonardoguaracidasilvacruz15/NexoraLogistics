package com.nexora.backend.pedidos;

import jakarta.validation.constraints.NotNull;

public class PedidoRequest {

    @NotNull
    private Long contratacaoId;


    // =========================================================
    // GETTER
    // =========================================================

    public Long getContratacaoId() {
        return contratacaoId;
    }
}