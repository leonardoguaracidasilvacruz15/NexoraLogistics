package com.nexora.backend.autenticacao.service;

import com.nexora.backend.autenticacao.model.PinSeguranca;
import com.nexora.backend.autenticacao.repository.PinSegurancaRepository;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;


@Service
public class PinSegurancaService {


    private final PinSegurancaRepository pinSegurancaRepository;

    private final PasswordEncoder passwordEncoder;

    private final SecureRandom secureRandom =
            new SecureRandom();


    // ============================================================
    // CARACTERES PERMITIDOS NO PIN
    // ============================================================

    private static final String CARACTERES =
            "ABCDEFGHJKLMNPQRSTUVWXYZ"
            + "abcdefghijkmnopqrstuvwxyz"
            + "23456789";


    public PinSegurancaService(
            PinSegurancaRepository pinSegurancaRepository,
            PasswordEncoder passwordEncoder
    ) {

        this.pinSegurancaRepository =
                pinSegurancaRepository;

        this.passwordEncoder =
                passwordEncoder;
    }


    // ============================================================
    // GERA / ROTACIONA PIN
    // ============================================================

    @Transactional
    public String gerarPin(
            Long usuarioId,
            String tipoUsuario
    ) {


        // ========================================================
        // DEFINE TAMANHO PELO TIPO DE USUÁRIO
        // ========================================================

        int tamanho;


        if ("SETOR".equals(tipoUsuario)) {

            tamanho = 10;

        } else if ("ADM".equals(tipoUsuario)) {

            tamanho = 15;

        } else {

            throw new IllegalArgumentException(
                    "Tipo de usuário não permitido para geração de PIN"
            );
        }


        // ========================================================
        // INVALIDA PINS ANTERIORES
        // ========================================================

        List<PinSeguranca> pinsAntigos =
                pinSegurancaRepository
                        .findAllByUsuarioIdAndUtilizadoFalse(
                                usuarioId
                        );


        for (PinSeguranca pinAntigo : pinsAntigos) {

            pinAntigo.setUtilizado(
                    true
            );
        }


        pinSegurancaRepository.saveAll(
                pinsAntigos
        );


        // ========================================================
        // GERA NOVO PIN
        // ========================================================

        StringBuilder pinBuilder =
                new StringBuilder();


        for (int i = 0; i < tamanho; i++) {

            int indice =
                    secureRandom.nextInt(
                            CARACTERES.length()
                    );


            pinBuilder.append(
                    CARACTERES.charAt(indice)
            );
        }


        String pin =
                pinBuilder.toString();


        // ========================================================
        // CRIA NOVO REGISTRO
        // ========================================================

        PinSeguranca novoPin =
                new PinSeguranca();


        novoPin.setUsuarioId(
                usuarioId
        );


        novoPin.setPinHash(
                passwordEncoder.encode(
                        pin
                )
        );


        LocalDateTime agora =
                LocalDateTime.now();


        novoPin.setCriadoEm(
                agora
        );


        // ========================================================
        // PIN VÁLIDO POR 30 DIAS
        // ========================================================

        novoPin.setValidoAte(
                agora.plusDays(30)
        );


        novoPin.setUtilizado(
                false
        );


        // ========================================================
        // SALVA NOVO PIN
        // ========================================================

        pinSegurancaRepository.save(
                novoPin
        );


        return pin;
    }


    // ============================================================
    // BUSCA PIN ATIVO
    // ============================================================

    public Optional<PinSeguranca> buscarPinAtivo(
            Long usuarioId
    ) {


        Optional<PinSeguranca> pinEncontrado =
                pinSegurancaRepository
                        .findTopByUsuarioIdAndUtilizadoFalseOrderByCriadoEmDesc(
                                usuarioId
                        );


        if (pinEncontrado.isEmpty()) {

            return Optional.empty();
        }


        PinSeguranca pin =
                pinEncontrado.get();


        // ========================================================
        // VERIFICA EXPIRAÇÃO
        // ========================================================

        if (pin.getValidoAte()
                .isBefore(LocalDateTime.now())) {

            return Optional.empty();
        }


        return Optional.of(pin);
    }


    // ============================================================
    // VALIDA PIN
    // ============================================================

    public boolean validarPin(
            Long usuarioId,
            String pinDigitado
    ) {


        Optional<PinSeguranca> pinEncontrado =
                buscarPinAtivo(
                        usuarioId
                );


        if (pinEncontrado.isEmpty()) {

            return false;
        }


        return passwordEncoder.matches(
                pinDigitado,
                pinEncontrado
                        .get()
                        .getPinHash()
        );
    }
}