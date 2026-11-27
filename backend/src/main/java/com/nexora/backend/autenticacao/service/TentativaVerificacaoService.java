package com.nexora.backend.autenticacao.service;

import com.nexora.backend.autenticacao.model.TentativaVerificacao;
import com.nexora.backend.autenticacao.repository.TentativaVerificacaoRepository;

import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class TentativaVerificacaoService {

    private final TentativaVerificacaoRepository tentativaVerificacaoRepository;

    public TentativaVerificacaoService(
            TentativaVerificacaoRepository tentativaVerificacaoRepository
    ) {
        this.tentativaVerificacaoRepository = tentativaVerificacaoRepository;
    }


    public void registrarTentativa(
            Long usuarioId,
            String tipoVerificacao,
            boolean sucesso
    ) {

        TentativaVerificacao tentativa = new TentativaVerificacao();

        tentativa.setUsuarioId(usuarioId);
        tentativa.setTipoVerificacao(tipoVerificacao);
        tentativa.setSucesso(sucesso);
        tentativa.setDataHora(LocalDateTime.now());

        tentativaVerificacaoRepository.save(tentativa);
    }


    public int contarFalhasConsecutivas(
            Long usuarioId,
            String tipoVerificacao
    ) {

        List<TentativaVerificacao> tentativas =
                tentativaVerificacaoRepository
                        .findTop3ByUsuarioIdAndTipoVerificacaoOrderByDataHoraDesc(
                                usuarioId,
                                tipoVerificacao
                        );

        int falhas = 0;

        for (TentativaVerificacao tentativa : tentativas) {

            if (Boolean.TRUE.equals(tentativa.getSucesso())) {
                break;
            }

            falhas++;
        }

        return falhas;
    }


    public boolean atingiuLimiteTentativas(
            Long usuarioId,
            String tipoVerificacao
    ) {

        return contarFalhasConsecutivas(
                usuarioId,
                tipoVerificacao
        ) >= 3;
    }
}