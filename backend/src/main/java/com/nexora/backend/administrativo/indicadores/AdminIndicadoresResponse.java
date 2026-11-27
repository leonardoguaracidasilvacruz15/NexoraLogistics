
package com.nexora.backend.administrativo.indicadores;

import java.math.BigDecimal;
import java.util.List;

public record AdminIndicadoresResponse(

        long totalClientes,
        long totalColaboradores,
        long totalMotoristas,
        long totalReboques,
        long reboquesRealizados,

        long totalPedidos,
        long pedidosConcluidos,
        long pedidosNaoConcluidos,

        BigDecimal valorTotalContratacoes,

        List<StatusQuantidade> pedidosPorStatus

) {

    public record StatusQuantidade(
            String status,
            long quantidade
    ) {}
}
