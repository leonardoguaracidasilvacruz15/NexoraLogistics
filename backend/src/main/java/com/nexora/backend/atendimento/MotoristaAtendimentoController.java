package com.nexora.backend.atendimento;

import com.nexora.backend.autenticacao.model.UsuarioAuth;
import com.nexora.backend.autenticacao.service.UsuarioAuthService;

import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/motorista/atendimentos")
public class MotoristaAtendimentoController {

    private final AtendimentoService atendimentoService;

    private final UsuarioAuthService usuarioAuthService;

    // ============================================================
    // CONSTRUTOR
    // ============================================================

    public MotoristaAtendimentoController(
            AtendimentoService atendimentoService,
            UsuarioAuthService usuarioAuthService
    ) {

        this.atendimentoService =
                atendimentoService;

        this.usuarioAuthService =
                usuarioAuthService;
    }

    // ============================================================
    // CRIAR ATENDIMENTO
    // ============================================================

    @PostMapping(
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<AtendimentoResponse> criar(

            @RequestParam("tipo")
            String tipo,

            @RequestParam("assunto")
            String assunto,

            @RequestParam("descricao")
            String descricao,

            @RequestParam(
                    value = "arquivo",
                    required = false
            )
            MultipartFile arquivo,

            Authentication authentication
    ) {

        // ========================================================
        // LOG DE DIAGNÓSTICO
        // ========================================================

        // ========================================================
        // VALIDAR DADOS
        // ========================================================

        validarDados(
                tipo,
                assunto,
                descricao
        );

        // ========================================================
        // MONTA REQUEST
        // ========================================================

        AtendimentoRequest request =
                new AtendimentoRequest();

        request.setTipo(
                tipo
        );

        request.setAssunto(
                assunto.trim()
        );

        request.setDescricao(
                descricao.trim()
        );

        // ========================================================
        // PEGA USUÁRIO PELO JWT
        // ========================================================

        Long usuarioId =
                buscarUsuarioId(
                        authentication
                );

        // ========================================================
        // CRIAR
        // ========================================================

        AtendimentoResponse response =
                atendimentoService.criar(
                        usuarioId,
                        request,
                        arquivo
                );

        // ========================================================
        // 201 CREATED
        // ========================================================

        return ResponseEntity
                .status(
                        HttpStatus.CREATED
                )
                .body(
                        response
                );
    }

    // ============================================================
    // LISTAR ATENDIMENTOS DO MOTORISTA
    // ============================================================

    @GetMapping
    public ResponseEntity<List<AtendimentoResponse>> listar(
            Authentication authentication
    ) {

        Long usuarioId =
                buscarUsuarioId(
                        authentication
                );

        List<AtendimentoResponse> atendimentos =
                atendimentoService
                        .listarPorUsuario(
                                usuarioId
                        );

        return ResponseEntity.ok(
                atendimentos
        );
    }

    // ============================================================
    // LISTAR POR STATUS
    // ============================================================

    @GetMapping("/status/{status}")
    public ResponseEntity<List<AtendimentoResponse>> listarPorStatus(

            @PathVariable
            String status,

            Authentication authentication
    ) {

        Long usuarioId =
                buscarUsuarioId(
                        authentication
                );

        List<AtendimentoResponse> atendimentos =
                atendimentoService
                        .listarPorUsuarioEStatus(
                                usuarioId,
                                status
                        );

        return ResponseEntity.ok(
                atendimentos
        );
    }

    // ============================================================
    // VISUALIZAR / BAIXAR ARQUIVO
    // ============================================================

    @GetMapping("/{atendimentoId}/arquivo")
    public ResponseEntity<Resource> baixarArquivo(

            @PathVariable
            Long atendimentoId,

            Authentication authentication
    ) {

        Long usuarioId =
                buscarUsuarioId(
                        authentication
                );

        AtendimentoService.ArquivoAtendimento arquivo =
                atendimentoService
                        .buscarArquivo(
                                usuarioId,
                                atendimentoId
                        );

        return ResponseEntity
                .ok()
                .contentType(
                        arquivo.mediaType()
                )
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,

                        "inline; filename=\""
                                + arquivo.nomeArquivo()
                                + "\""
                )
                .body(
                        arquivo.resource()
                );
    }

    // ============================================================
    // VALIDAR DADOS
    // ============================================================

    private void validarDados(

            String tipo,

            String assunto,

            String descricao
    ) {

        if (
                tipo == null
                ||
                tipo.isBlank()
        ) {

            throw new IllegalArgumentException(
                    "Tipo da solicitacao e obrigatorio."
            );
        }

        if (
                assunto == null
                ||
                assunto.isBlank()
        ) {

            throw new IllegalArgumentException(
                    "Assunto e obrigatorio."
            );
        }

        if (
                descricao == null
                ||
                descricao.isBlank()
        ) {

            throw new IllegalArgumentException(
                    "Descricao e obrigatoria."
            );
        }

        if (
                assunto.length() > 100
        ) {

            throw new IllegalArgumentException(
                    "O assunto deve ter no maximo 100 caracteres."
            );
        }

        if (
                descricao.length() > 500
        ) {

            throw new IllegalArgumentException(
                    "A descricao deve ter no maximo 500 caracteres."
            );
        }

        // ========================================================
        // TIPOS ACEITOS PELO MOTORISTA
        // ========================================================

        if (
                !tipo.equals("REBOQUE")
                &&
                !tipo.equals("ROUBO")
                &&
                !tipo.equals("ACIDENTE")
                &&
                !tipo.equals("CARGA")
                &&
                !tipo.equals("ERRO_ROTA")
                &&
                !tipo.equals("OUTROS")
        ) {

            throw new IllegalArgumentException(
                    "Tipo de solicitacao invalido."
            );
        }
    }

    // ============================================================
    // BUSCAR USUÁRIO AUTENTICADO
    // ============================================================

    private Long buscarUsuarioId(
            Authentication authentication
    ) {

        if (authentication == null) {

            throw new IllegalArgumentException(
                    "Usuario nao autenticado."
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
                                                "Usuario autenticado nao encontrado."
                                        )
                        );

        return usuario.getId();
    }
}
