package com.nexora.backend.autenticacao.repository;

import com.nexora.backend.autenticacao.model.PinSeguranca;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;


public interface PinSegurancaRepository
        extends JpaRepository<PinSeguranca, Long> {


    // ============================================================
    // BUSCA O PIN ATIVO MAIS RECENTE
    // ============================================================

    Optional<PinSeguranca>
    findTopByUsuarioIdAndUtilizadoFalseOrderByCriadoEmDesc(
            Long usuarioId
    );


    // ============================================================
    // BUSCA TODOS OS PINS AINDA NÃO INVALIDADOS
    // ============================================================

    List<PinSeguranca>
    findAllByUsuarioIdAndUtilizadoFalse(
            Long usuarioId
    );
}