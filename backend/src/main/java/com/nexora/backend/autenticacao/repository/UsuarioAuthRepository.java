package com.nexora.backend.autenticacao.repository;

import com.nexora.backend.autenticacao.model.UsuarioAuth;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UsuarioAuthRepository extends JpaRepository<UsuarioAuth, Long> {

    Optional<UsuarioAuth> findByEmail(String email);

}