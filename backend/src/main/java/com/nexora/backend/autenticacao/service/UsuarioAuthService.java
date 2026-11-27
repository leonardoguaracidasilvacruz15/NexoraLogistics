package com.nexora.backend.autenticacao.service;

import com.nexora.backend.autenticacao.model.UsuarioAuth;
import com.nexora.backend.autenticacao.repository.UsuarioAuthRepository;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class UsuarioAuthService {

    private final UsuarioAuthRepository usuarioAuthRepository;
    private final PasswordEncoder passwordEncoder;


    public UsuarioAuthService(
            UsuarioAuthRepository usuarioAuthRepository,
            PasswordEncoder passwordEncoder
    ) {

        this.usuarioAuthRepository = usuarioAuthRepository;
        this.passwordEncoder = passwordEncoder;
    }


    public Optional<UsuarioAuth> buscarPorEmail(
            String email
    ) {

        return usuarioAuthRepository.findByEmail(email);
    }


    public boolean senhaCorreta(
            UsuarioAuth usuario,
            String senhaDigitada
    ) {

        return passwordEncoder.matches(
                senhaDigitada,
                usuario.getSenhaHash()
        );
    }


    public boolean usuarioEstaAtivo(
            UsuarioAuth usuario
    ) {

        return Boolean.TRUE.equals(
                usuario.getAtivo()
        );
    }


    public boolean usuarioEstaBloqueado(
            UsuarioAuth usuario
    ) {

        return Boolean.TRUE.equals(
                usuario.getBloqueado()
        );
    }


    public void bloquearUsuario(
            UsuarioAuth usuario
    ) {

        usuario.setBloqueado(true);

        usuarioAuthRepository.save(usuario);
    }


    // ============================================================
    // ATIVA USUÁRIO APÓS CONFIRMAÇÃO DO CADASTRO
    // ============================================================

    public void ativarUsuario(
            UsuarioAuth usuario
    ) {

        usuario.setAtivo(true);

        usuarioAuthRepository.save(usuario);
    }
}