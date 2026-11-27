package com.nexora.backend.autenticacao.service;

import com.nexora.backend.autenticacao.model.CodigoVerificacao;
import com.nexora.backend.autenticacao.repository.CodigoVerificacaoRepository;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;


@Service
public class CodigoVerificacaoService {


    private final CodigoVerificacaoRepository codigoVerificacaoRepository;

    private final PasswordEncoder passwordEncoder;

    private final SecureRandom secureRandom =
            new SecureRandom();


    public CodigoVerificacaoService(
            CodigoVerificacaoRepository codigoVerificacaoRepository,
            PasswordEncoder passwordEncoder
    ) {

        this.codigoVerificacaoRepository =
                codigoVerificacaoRepository;

        this.passwordEncoder =
                passwordEncoder;
    }


    // ============================================================
    // GERA CÓDIGO DE VERIFICAÇÃO
    // ============================================================

    @Transactional
    public String gerarCodigo(
            Long usuarioId
    ) {


        // ========================================================
        // INVALIDA CÓDIGOS ANTERIORES
        // ========================================================

        List<CodigoVerificacao> codigosAntigos =
                codigoVerificacaoRepository
                        .findAllByUsuarioIdAndUtilizadoFalse(
                                usuarioId
                        );


        for (CodigoVerificacao codigoAntigo : codigosAntigos) {

            codigoAntigo.setUtilizado(true);
        }


        codigoVerificacaoRepository.saveAll(
                codigosAntigos
        );


        // ========================================================
        // GERA NOVO CÓDIGO
        // ========================================================

        int numero =
                secureRandom.nextInt(
                        1_000_000
                );


        String codigo =
                String.format(
                        "%06d",
                        numero
                );


        // ========================================================
        // CRIA REGISTRO DO NOVO CÓDIGO
        // ========================================================

        CodigoVerificacao codigoVerificacao =
                new CodigoVerificacao();


        codigoVerificacao.setUsuarioId(
                usuarioId
        );


        codigoVerificacao.setCodigoHash(
                passwordEncoder.encode(
                        codigo
                )
        );


        LocalDateTime agora =
                LocalDateTime.now();


        codigoVerificacao.setCriadoEm(
                agora
        );


        codigoVerificacao.setValidoAte(
                agora.plusMinutes(10)
        );


        codigoVerificacao.setUtilizado(
                false
        );


        // ========================================================
        // SALVA NOVO CÓDIGO
        // ========================================================

        codigoVerificacaoRepository.save(
                codigoVerificacao
        );


        return codigo;
    }


    // ============================================================
    // BUSCA CÓDIGO ATIVO
    // ============================================================

    public Optional<CodigoVerificacao> buscarCodigoAtivo(
            Long usuarioId
    ) {


        Optional<CodigoVerificacao> codigoEncontrado =
                codigoVerificacaoRepository
                        .findTopByUsuarioIdAndUtilizadoFalseOrderByCriadoEmDesc(
                                usuarioId
                        );


        if (codigoEncontrado.isEmpty()) {

            return Optional.empty();
        }


        CodigoVerificacao codigo =
                codigoEncontrado.get();


        if (codigo.getValidoAte()
                .isBefore(LocalDateTime.now())) {

            return Optional.empty();
        }


        return Optional.of(codigo);
    }


    // ============================================================
    // VALIDA E CONSOME CÓDIGO
    // ============================================================

    @Transactional
    public boolean validarEConsumirCodigo(
            Long usuarioId,
            String codigoDigitado
    ) {


        // ========================================================
        // BUSCA O CÓDIGO COM LOCK DE ESCRITA
        // ========================================================

        Optional<CodigoVerificacao> codigoEncontrado =
                codigoVerificacaoRepository
                        .findTopWithLockByUsuarioIdAndUtilizadoFalseOrderByCriadoEmDesc(
                                usuarioId
                        );


        if (codigoEncontrado.isEmpty()) {

            return false;
        }


        CodigoVerificacao codigo =
                codigoEncontrado.get();


        // ========================================================
        // VERIFICA EXPIRAÇÃO
        // ========================================================

        if (codigo.getValidoAte()
                .isBefore(LocalDateTime.now())) {

            return false;
        }


        // ========================================================
        // COMPARA CÓDIGO COM HASH
        // ========================================================

        boolean codigoCorreto =
                passwordEncoder.matches(
                        codigoDigitado,
                        codigo.getCodigoHash()
                );


        if (!codigoCorreto) {

            return false;
        }


        // ========================================================
        // CONSOME O CÓDIGO
        // ========================================================

        codigo.setUtilizado(
                true
        );


        codigoVerificacaoRepository.save(
                codigo
        );


        return true;
    }
}