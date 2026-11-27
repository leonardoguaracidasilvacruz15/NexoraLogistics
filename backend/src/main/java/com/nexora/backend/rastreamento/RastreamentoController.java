package com.nexora.backend.rastreamento;

import com.nexora.backend.autenticacao.model.UsuarioAuth;
import com.nexora.backend.autenticacao.service.UsuarioAuthService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/rastreamento")
public class RastreamentoController {

    private final RastreamentoService rastreamentoService;
    private final UsuarioAuthService usuarioAuthService;


    // =========================================================
    // CONSTRUTOR / INJEÇÃO DE DEPENDÊNCIAS
    // =========================================================

    public RastreamentoController(
            RastreamentoService rastreamentoService,
            UsuarioAuthService usuarioAuthService
    ) {

        this.rastreamentoService =
                rastreamentoService;

        this.usuarioAuthService =
                usuarioAuthService;
    }


    // =========================================================
    // MOTORISTA - ATUALIZAR POSIÇÃO
    // =========================================================

    @PostMapping("/motorista/atualizar")
    public ResponseEntity<RastreamentoInternoResponse>
    atualizarPosicao(
            @Valid
            @RequestBody RastreamentoRequest request,
            Authentication authentication
    ) {

        Long usuarioId =
                buscarUsuarioId(
                        authentication
                );


        RastreamentoInternoResponse response =
                rastreamentoService.atualizarPosicao(
                        usuarioId,
                        request
                );


        return ResponseEntity.ok(
                response
        );
    }


    // =========================================================
    // INTERNO - CENTRAL / OPERACIONAL / ADM
    // =========================================================

    @GetMapping("/interno/motorista/{motoristaId}")
    public ResponseEntity<RastreamentoInternoResponse>
    buscarInterno(
            @PathVariable Long motoristaId
    ) {

        RastreamentoInternoResponse response =
                rastreamentoService.buscarInterno(
                        motoristaId
                );


        return ResponseEntity.ok(
                response
        );
    }


    // =========================================================
    // CLIENTE - RASTREAMENTO ATUAL
    // BACKEND DESCOBRE AUTOMATICAMENTE A VIAGEM
    // =========================================================

    @GetMapping("/cliente/atual")
    public ResponseEntity<RastreamentoClienteResponse>
    buscarClienteAtual(
            Authentication authentication
    ) {

        Long usuarioId =
                buscarUsuarioId(
                        authentication
                );


        RastreamentoClienteResponse response =
                rastreamentoService.buscarClienteAtual(
                        usuarioId
                );


        return ResponseEntity.ok(
                response
        );
    }


    // =========================================================
    // CLIENTE - BUSCAR CONTRATAÇÃO ESPECÍFICA
    // =========================================================

    @GetMapping("/cliente/{contratacaoId}")
    public ResponseEntity<RastreamentoClienteResponse>
    buscarCliente(
            @PathVariable Long contratacaoId,
            Authentication authentication
    ) {

        Long usuarioId =
                buscarUsuarioId(
                        authentication
                );


        RastreamentoClienteResponse response =
                rastreamentoService.buscarCliente(
                        usuarioId,
                        contratacaoId
                );


        return ResponseEntity.ok(
                response
        );
    }


    // =========================================================
    // DESCOBRIR USUÁRIO AUTENTICADO
    // =========================================================

    private Long buscarUsuarioId(
            Authentication authentication
    ) {

        String email =
                authentication.getName();


        UsuarioAuth usuario =
                usuarioAuthService
                        .buscarPorEmail(
                                email
                        )
                        .orElseThrow(() ->
                                new IllegalArgumentException(
                                        "Usuário autenticado não encontrado."
                                )
                        );


        return usuario.getId();
    }
}