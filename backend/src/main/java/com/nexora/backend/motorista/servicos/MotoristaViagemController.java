package com.nexora.backend.motorista.servicos;

import com.nexora.backend.autenticacao.model.UsuarioAuth;
import com.nexora.backend.autenticacao.service.UsuarioAuthService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;


@RestController
@RequestMapping("/api/motorista/viagens")
public class MotoristaViagemController {


    private final MotoristaViagemService motoristaViagemService;

    private final UsuarioAuthService usuarioAuthService;


    // ============================================================
    // CONSTRUTOR
    // ============================================================

    public MotoristaViagemController(
            MotoristaViagemService motoristaViagemService,
            UsuarioAuthService usuarioAuthService
    ) {

        this.motoristaViagemService =
                motoristaViagemService;

        this.usuarioAuthService =
                usuarioAuthService;
    }


    // ============================================================
    // LISTAR VIAGENS DO MOTORISTA AUTENTICADO
    // ============================================================

    @GetMapping
    public ResponseEntity<List<ViagemResponse>> listar(
            Authentication authentication
    ) {


        // ========================================================
        // DESCOBRIR USUÁRIO PELO JWT
        // ========================================================

        Long usuarioId =
                buscarUsuarioId(
                        authentication
                );


        // ========================================================
        // BUSCAR VIAGENS
        // ========================================================

        List<ViagemResponse> viagens =
                motoristaViagemService
                        .listarViagens(
                                usuarioId
                        );


        // ========================================================
        // RESPOSTA
        // ========================================================

        return ResponseEntity.ok(
                viagens
        );
    }


    // ============================================================
    // BUSCAR USUÁRIO AUTENTICADO
    // ============================================================

    private Long buscarUsuarioId(
            Authentication authentication
    ) {


        if (authentication == null) {

            throw new IllegalArgumentException(
                    "Usuário não autenticado."
            );
        }


        String email =
                authentication
                        .getName();


        UsuarioAuth usuario =
                usuarioAuthService
                        .buscarPorEmail(
                                email
                        )
                        .orElseThrow(
                                () ->
                                        new IllegalArgumentException(
                                                "Usuário autenticado não encontrado."
                                        )
                        );


        return usuario.getId();
    }
}