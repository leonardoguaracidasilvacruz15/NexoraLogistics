package com.nexora.backend.autenticacao.service;

import com.nexora.backend.autenticacao.model.UsuarioAuth;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Date;


@Service
public class JwtService {


    private final SecretKey chave;


    // ============================================================
    // CONSTRUTOR
    // ============================================================

    public JwtService(
            @Value("${jwt.secret}") String segredo
    ) {

        this.chave =
                Keys.hmacShaKeyFor(
                        segredo.getBytes(
                                StandardCharsets.UTF_8
                        )
                );
    }


    // ============================================================
    // GERA TOKEN JWT
    // ============================================================

    public String gerarToken(
            UsuarioAuth usuario
    ) {


        Instant agora =
                Instant.now();


        Instant expiracao =
                agora.plus(
                        2,
                        ChronoUnit.HOURS
                );


        return Jwts.builder()

                .subject(
                        usuario.getEmail()
                )

                .claim(
                        "usuarioId",
                        usuario.getId()
                )

                .claim(
                        "tipoUsuario",
                        usuario.getTipoUsuario()
                )

                .issuedAt(
                        Date.from(agora)
                )

                .expiration(
                        Date.from(expiracao)
                )

                .signWith(
                        chave
                )

                .compact();
    }


    // ============================================================
    // EXTRAI TODAS AS INFORMAÇÕES DO TOKEN
    // ============================================================

    public Claims extrairClaims(
            String token
    ) {


        return Jwts.parser()

                .verifyWith(
                        chave
                )

                .build()

                .parseSignedClaims(
                        token
                )

                .getPayload();
    }


    // ============================================================
    // EXTRAI E-MAIL
    // ============================================================

    public String extrairEmail(
            String token
    ) {

        return extrairClaims(token)
                .getSubject();
    }


    // ============================================================
    // EXTRAI TIPO DE USUÁRIO
    // ============================================================

    public String extrairTipoUsuario(
            String token
    ) {

        return extrairClaims(token)
                .get(
                        "tipoUsuario",
                        String.class
                );
    }


    // ============================================================
    // VERIFICA SE TOKEN ESTÁ EXPIRADO
    // ============================================================

    public boolean tokenExpirado(
            String token
    ) {


        Date expiracao =
                extrairClaims(token)
                        .getExpiration();


        return expiracao.before(
                new Date()
        );
    }
}