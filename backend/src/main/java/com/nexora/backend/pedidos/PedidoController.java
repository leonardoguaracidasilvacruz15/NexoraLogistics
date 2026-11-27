package com.nexora.backend.pedidos;

import com.nexora.backend.autenticacao.model.UsuarioAuth;
import com.nexora.backend.autenticacao.service.UsuarioAuthService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/cliente/pedidos")
public class PedidoController {

    private final PedidoService pedidoService;
    private final UsuarioAuthService usuarioAuthService;


    // =========================================================
    // CONSTRUTOR / INJEÇÃO DE DEPENDÊNCIAS
    // =========================================================

    public PedidoController(
            PedidoService pedidoService,
            UsuarioAuthService usuarioAuthService
    ) {
        this.pedidoService = pedidoService;
        this.usuarioAuthService = usuarioAuthService;
    }


    // =========================================================
    // CRIAR PEDIDO
    // =========================================================

    @PostMapping
    public ResponseEntity<PedidoResponse> criar(
            @Valid @RequestBody PedidoRequest request,
            Authentication authentication
    ) {

        Long usuarioId =
                buscarUsuarioId(authentication);

        PedidoResponse response =
                pedidoService.criar(
                        usuarioId,
                        request
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }


    // =========================================================
    // LISTAR PEDIDOS DO CLIENTE AUTENTICADO
    // =========================================================

    @GetMapping
    public ResponseEntity<List<PedidoResponse>> listar(
            Authentication authentication
    ) {

        Long usuarioId =
                buscarUsuarioId(authentication);

        List<PedidoResponse> pedidos =
                pedidoService.listarPorUsuario(
                        usuarioId
                );

        return ResponseEntity.ok(
                pedidos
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
                        .buscarPorEmail(email)
                        .orElseThrow(() ->
                                new IllegalArgumentException(
                                        "Usuário autenticado não encontrado."
                                )
                        );

        return usuario.getId();
    }
}