package com.nexora.backend.contratacao;

import com.nexora.backend.autenticacao.model.UsuarioAuth;
import com.nexora.backend.autenticacao.service.UsuarioAuthService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/cliente/contratacoes")
public class ContratacaoController {

    private final ContratacaoService contratacaoService;
    private final UsuarioAuthService usuarioAuthService;

    // =========================================================
    // CONSTRUTOR / INJEÇÃO DE DEPENDÊNCIAS
    // =========================================================

    public ContratacaoController(
            ContratacaoService contratacaoService,
            UsuarioAuthService usuarioAuthService) {
        this.contratacaoService = contratacaoService;
        this.usuarioAuthService = usuarioAuthService;
    }

    // =========================================================
    // CRIAR CONTRATAÇÃO
    // =========================================================

    @PostMapping
    public ResponseEntity<ContratacaoResponse> criar(
            @Valid @RequestBody ContratacaoRequest request,
            Authentication authentication) {
        Long usuarioId = buscarUsuarioId(authentication);

        ContratacaoResponse response = contratacaoService.criar(
                usuarioId,
                request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // =========================================================
    // LISTAR CONTRATAÇÕES DO CLIENTE AUTENTICADO
    // =========================================================
    
    @GetMapping
    public ResponseEntity<List<ContratacaoResponse>> listar(
            Authentication authentication) {

        Long usuarioId = buscarUsuarioId(authentication);

        List<ContratacaoResponse> contratacoes = contratacaoService.listarPorUsuario(
                usuarioId);

        return ResponseEntity.ok(contratacoes);
    }

    // =========================================================
    // DESCOBRIR USUÁRIO AUTENTICADO
    // =========================================================

    private Long buscarUsuarioId(
            Authentication authentication) {

        String email = authentication.getName();

        UsuarioAuth usuario = usuarioAuthService
                .buscarPorEmail(email)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Usuário autenticado não encontrado."));

        return usuario.getId();
    }
}