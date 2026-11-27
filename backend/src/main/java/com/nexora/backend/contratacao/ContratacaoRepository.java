package com.nexora.backend.contratacao;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ContratacaoRepository
        extends JpaRepository<Contratacao, Long> {

    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    @org.springframework.data.jpa.repository.Query("select c from Contratacao c where c.id = :id")
    Optional<Contratacao> buscarParaAtualizacao(@org.springframework.data.repository.query.Param("id") Long id);

    // =========================================================
    // CONTRATAÇÕES DO CLIENTE
    // =========================================================

    List<Contratacao> findByClienteIdOrderByCriadoEmDesc(
            Long clienteId
    );


    // =========================================================
    // CONTRATAÇÕES POR STATUS
    // =========================================================

    List<Contratacao> findByStatusOrderByCriadoEmDesc(
            String status
    );


    // =========================================================
    // TODAS AS CONTRATAÇÕES
    // =========================================================

    List<Contratacao> findAllByOrderByCriadoEmDesc();


    // =========================================================
    // VIAGEM ATIVA DO CLIENTE
    // =========================================================

    Optional<Contratacao>
    findFirstByClienteIdAndStatusInOrderByAtualizadoEmDesc(
            Long clienteId,
            List<String> status
    );
}