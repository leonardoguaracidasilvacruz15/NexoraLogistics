package com.nexora.backend.pedidos;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PedidoRepository
        extends JpaRepository<Pedido, Long> {

    List<Pedido> findByClienteIdOrderByCriadoEmDesc(
            Long clienteId
    );

    Optional<Pedido> findByContratacaoId(
            Long contratacaoId
    );

    boolean existsByContratacaoId(
            Long contratacaoId
    );

    Optional<Pedido> findByNumero(
            String numero
    );
}