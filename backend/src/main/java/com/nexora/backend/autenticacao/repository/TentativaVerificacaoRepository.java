package com.nexora.backend.autenticacao.repository;

import com.nexora.backend.autenticacao.model.TentativaVerificacao;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TentativaVerificacaoRepository
        extends JpaRepository<TentativaVerificacao, Long> {

    List<TentativaVerificacao>
    findTop3ByUsuarioIdAndTipoVerificacaoOrderByDataHoraDesc(
            Long usuarioId,
            String tipoVerificacao
    );
}