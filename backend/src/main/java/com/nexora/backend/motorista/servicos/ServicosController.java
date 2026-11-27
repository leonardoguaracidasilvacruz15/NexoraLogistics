package com.nexora.backend.motorista.servicos;

import com.nexora.backend.autenticacao.model.UsuarioAuth;
import com.nexora.backend.autenticacao.service.UsuarioAuthService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/motorista/servicos")
public class ServicosController {

    private final ServicosService servicosService;
    private final UsuarioAuthService usuarioAuthService;


    // =========================================================
    // CONSTRUTOR / INJEÇÃO DE DEPENDÊNCIAS
    // =========================================================

    public ServicosController(
            ServicosService servicosService,
            UsuarioAuthService usuarioAuthService
    ) {
        this.servicosService = servicosService;
        this.usuarioAuthService = usuarioAuthService;
    }


    // =========================================================
    // LISTAR SERVIÇOS DISPONÍVEIS
    // =========================================================

    @GetMapping("/disponiveis")
    public ResponseEntity<List<ServicosResponse>> listarDisponiveis() {

        List<ServicosResponse> servicos =
                servicosService.listarDisponiveis();

        return ResponseEntity.ok(servicos);
    }


    // =========================================================
    // ACEITAR SERVIÇO
    // =========================================================

    @PostMapping("/aceitar")
    public ResponseEntity<ServicosResponse> aceitar(
            @Valid @RequestBody ServicosRequest request,
            Authentication authentication
    ) {

        Long usuarioId =
                buscarUsuarioId(authentication);

        ServicosResponse response =
                servicosService.aceitar(
                        usuarioId,
                        request
                );

        return ResponseEntity.ok(response);
    }


    // =========================================================
    // LISTAR SERVIÇOS DO MOTORISTA
    // =========================================================

    @GetMapping("/aceitos")
    public ResponseEntity<List<ServicosResponse>> listarAceitos(
            Authentication authentication
    ) {

        Long usuarioId =
                buscarUsuarioId(authentication);

        List<ServicosResponse> servicos =
                servicosService.listarAceitos(
                        usuarioId
                );

        return ResponseEntity.ok(servicos);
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