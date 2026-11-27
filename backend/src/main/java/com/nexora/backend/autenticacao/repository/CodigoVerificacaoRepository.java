package com.nexora.backend.autenticacao.repository;

import com.nexora.backend.autenticacao.model.CodigoVerificacao;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;

import java.util.List;
import java.util.Optional;


public interface CodigoVerificacaoRepository
        extends JpaRepository<CodigoVerificacao, Long> {


    // ============================================================
    // BUSCA ÚLTIMO CÓDIGO NÃO UTILIZADO
    // ============================================================

    Optional<CodigoVerificacao>
    findTopByUsuarioIdAndUtilizadoFalseOrderByCriadoEmDesc(
            Long usuarioId
    );


    // ============================================================
    // BUSCA CÓDIGOS ANTIGOS NÃO UTILIZADOS
    // ============================================================

    List<CodigoVerificacao>
    findAllByUsuarioIdAndUtilizadoFalse(
            Long usuarioId
    );


    // ============================================================
    // BUSCA CÓDIGO COM LOCK PARA CONSUMO
    // ============================================================

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<CodigoVerificacao>
    findTopWithLockByUsuarioIdAndUtilizadoFalseOrderByCriadoEmDesc(
            Long usuarioId
    );
}