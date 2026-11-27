package com.nexora.backend.autenticacao.controller;

import com.nexora.backend.autenticacao.dto.VerificacaoComPinRequest;
import com.nexora.backend.autenticacao.dto.VerificacaoUsuarioRequest;

import com.nexora.backend.autenticacao.model.UsuarioAuth;
import com.nexora.backend.setores.Setor;
import com.nexora.backend.setores.SetorRepository;

import com.nexora.backend.autenticacao.service.CodigoVerificacaoService;
import com.nexora.backend.autenticacao.service.JwtService;
import com.nexora.backend.autenticacao.service.PinSegurancaService;
import com.nexora.backend.autenticacao.service.TentativaVerificacaoService;
import com.nexora.backend.autenticacao.service.UsuarioAuthService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.List;
import java.util.Locale;
import java.util.Optional;


@RestController
@RequestMapping("/api/verificacao")
public class VerificacaoController {


    private final UsuarioAuthService usuarioAuthService;

    private final PinSegurancaService pinSegurancaService;

    private final CodigoVerificacaoService codigoVerificacaoService;

    private final TentativaVerificacaoService tentativaVerificacaoService;

    private final JwtService jwtService;

    private final SetorRepository setorRepository;


    public VerificacaoController(
            UsuarioAuthService usuarioAuthService,
            PinSegurancaService pinSegurancaService,
            CodigoVerificacaoService codigoVerificacaoService,
            TentativaVerificacaoService tentativaVerificacaoService,
            JwtService jwtService,
            SetorRepository setorRepository
    ) {

        this.usuarioAuthService =
                usuarioAuthService;

        this.pinSegurancaService =
                pinSegurancaService;

        this.codigoVerificacaoService =
                codigoVerificacaoService;

        this.tentativaVerificacaoService =
                tentativaVerificacaoService;

        this.jwtService =
                jwtService;

        this.setorRepository = setorRepository;
    }


    // ============================================================
    // ATIVAÇÃO DE CADASTRO - CLIENTE / MOTORISTA
    // ============================================================

    @PostMapping("/cadastro")
    public ResponseEntity<?> verificarCadastro(
            @Valid @RequestBody VerificacaoUsuarioRequest dados
    ) {

        String email =
                dados.email();

        String codigo =
                dados.codigo();


        // ========================================================
        // BUSCA USUÁRIO
        // ========================================================

        Optional<UsuarioAuth> usuarioEncontrado =
                usuarioAuthService.buscarPorEmail(
                        email
                );


        if (usuarioEncontrado.isEmpty()) {

            return ResponseEntity
                    .status(401)
                    .body(
                            Map.of(
                                    "sucesso", false,
                                    "mensagem",
                                    "Dados de verificação inválidos"
                            )
                    );
        }


        UsuarioAuth usuario =
                usuarioEncontrado.get();


        // ========================================================
        // CONFERE TIPO DE USUÁRIO
        // ========================================================

        if (
                !"CLIENTE".equals(
                        usuario.getTipoUsuario()
                )
                &&
                !"MOTORISTA".equals(
                        usuario.getTipoUsuario()
                )
        ) {

            return ResponseEntity
                    .status(403)
                    .body(
                            Map.of(
                                    "sucesso", false,
                                    "mensagem",
                                    "Tipo de usuário inválido"
                            )
                    );
        }


        // ========================================================
        // CONFERE BLOQUEIO
        // ========================================================

        if (
                usuarioAuthService
                        .usuarioEstaBloqueado(
                                usuario
                        )
        ) {

            return ResponseEntity
                    .status(403)
                    .body(
                            Map.of(
                                    "sucesso", false,
                                    "mensagem",
                                    "Usuário bloqueado"
                            )
                    );
        }


        // ========================================================
        // NÃO PERMITE REATIVAR CONTA JÁ ATIVA
        // ========================================================

        if (
                usuarioAuthService
                        .usuarioEstaAtivo(
                                usuario
                        )
        ) {

            return ResponseEntity
                    .status(409)
                    .body(
                            Map.of(
                                    "sucesso", false,
                                    "mensagem",
                                    "Usuário já está ativo"
                            )
                    );
        }


        String tipoTentativa =
                "VERIFICACAO_CADASTRO";


        // ========================================================
        // VALIDA E CONSOME O CÓDIGO
        // ========================================================

        if (
                !codigoVerificacaoService
                        .validarEConsumirCodigo(
                                usuario.getId(),
                                codigo
                        )
        ) {

            return registrarFalha(
                    usuario,
                    tipoTentativa,
                    "Código de verificação incorreto ou expirado"
            );
        }


        // ========================================================
        // ATIVA A CONTA
        // ========================================================

        usuarioAuthService.ativarUsuario(
                usuario
        );


        // ========================================================
        // REGISTRA SUCESSO
        // ========================================================

        tentativaVerificacaoService
                .registrarTentativa(
                        usuario.getId(),
                        tipoTentativa,
                        true
                );


        // ========================================================
        // GERA JWT APÓS ATIVAÇÃO
        // ========================================================

        String token =
                jwtService.gerarToken(
                        usuario
                );


        // ========================================================
        // RESPOSTA
        // ========================================================

        return ResponseEntity.ok(
                Map.of(
                        "sucesso", true,

                        "mensagem",
                        "Cadastro confirmado com sucesso",

                        "tipoUsuario",
                        usuario.getTipoUsuario(),

                        "nome",
                        usuario.getNome(),

                        "token",
                        token
                )
        );
    }


    // ============================================================
    // CLIENTE / MOTORISTA
    // ============================================================

    @PostMapping("/usuario")
    public ResponseEntity<?> verificarUsuario(
            @Valid @RequestBody VerificacaoUsuarioRequest dados
    ) {

        String email =
                dados.email();

        String codigo =
                dados.codigo();


        // ========================================================
        // BUSCA USUÁRIO
        // ========================================================

        Optional<UsuarioAuth> usuarioEncontrado =
                usuarioAuthService.buscarPorEmail(
                        email
                );


        if (usuarioEncontrado.isEmpty()) {

            return ResponseEntity
                    .status(401)
                    .body(
                            Map.of(
                                    "sucesso", false,
                                    "mensagem",
                                    "Dados de verificação inválidos"
                            )
                    );
        }


        UsuarioAuth usuario =
                usuarioEncontrado.get();


        // ========================================================
        // CONFERE TIPO DE USUÁRIO
        // ========================================================

        if (
                !"CLIENTE".equals(
                        usuario.getTipoUsuario()
                )
                &&
                !"MOTORISTA".equals(
                        usuario.getTipoUsuario()
                )
        ) {

            return ResponseEntity
                    .status(403)
                    .body(
                            Map.of(
                                    "sucesso", false,
                                    "mensagem",
                                    "Tipo de usuário inválido"
                            )
                    );
        }


        // ========================================================
        // CONFERE BLOQUEIO
        // ========================================================

        if (
                usuarioAuthService
                        .usuarioEstaBloqueado(
                                usuario
                        )
        ) {

            return ResponseEntity
                    .status(403)
                    .body(
                            Map.of(
                                    "sucesso", false,
                                    "mensagem",
                                    "Usuário bloqueado"
                            )
                    );
        }


        // ========================================================
        // CONFERE SE USUÁRIO ESTÁ ATIVO
        // ========================================================

        if (
                !usuarioAuthService
                        .usuarioEstaAtivo(
                                usuario
                        )
        ) {

            return ResponseEntity
                    .status(403)
                    .body(
                            Map.of(
                                    "sucesso", false,
                                    "mensagem",
                                    "Usuário inativo"
                            )
                    );
        }


        String tipoTentativa =
                "VERIFICACAO_USUARIO";


        // ========================================================
        // VALIDA E CONSOME O CÓDIGO
        // ========================================================

        if (
                !codigoVerificacaoService
                        .validarEConsumirCodigo(
                                usuario.getId(),
                                codigo
                        )
        ) {

            return registrarFalha(
                    usuario,
                    tipoTentativa,
                    "Código de verificação incorreto ou expirado"
            );
        }


        // ========================================================
        // REGISTRA SUCESSO
        // ========================================================

        tentativaVerificacaoService
                .registrarTentativa(
                        usuario.getId(),
                        tipoTentativa,
                        true
                );


        // ========================================================
        // GERA JWT APÓS VERIFICAÇÃO COMPLETA
        // ========================================================

        String token =
                jwtService.gerarToken(
                        usuario
                );


        // ========================================================
        // RESPOSTA
        // ========================================================

        return ResponseEntity.ok(
                Map.of(
                        "sucesso", true,

                        "mensagem",
                        "Verificação realizada com sucesso",

                        "tipoUsuario",
                        usuario.getTipoUsuario(),

                        "nome",
                        usuario.getNome(),

                        "token",
                        token
                )
        );
    }


    // ============================================================
    // SETOR
    // ============================================================

    @PostMapping("/setor")
    public ResponseEntity<?> verificarSetor(
            @Valid @RequestBody VerificacaoComPinRequest dados
    ) {

        return verificarComPin(
                dados,
                "SETOR",
                "VERIFICACAO_SETOR"
        );
    }


    // ============================================================
    // ADM
    // ============================================================

    @PostMapping("/adm")
    public ResponseEntity<?> verificarAdm(
            @Valid @RequestBody VerificacaoComPinRequest dados
    ) {

        return verificarComPin(
                dados,
                "ADM",
                "PIN"
        );
    }


    // ============================================================
    // VERIFICAÇÃO COM PIN
    // ============================================================

    private ResponseEntity<?> verificarComPin(
            VerificacaoComPinRequest dados,
            String tipoUsuarioEsperado,
            String tipoTentativa
    ) {

        String email =
                dados.email();

        String pin =
                dados.pin();

        String codigo =
                dados.codigo();


        // ========================================================
        // BUSCA USUÁRIO
        // ========================================================

        Optional<UsuarioAuth> usuarioEncontrado =
                usuarioAuthService.buscarPorEmail(
                        email
                );


        if (usuarioEncontrado.isEmpty()) {

            return ResponseEntity
                    .status(401)
                    .body(
                            Map.of(
                                    "sucesso", false,
                                    "mensagem",
                                    "Dados de verificação inválidos"
                            )
                    );
        }


        UsuarioAuth usuario =
                usuarioEncontrado.get();


        // ========================================================
        // CONFERE TIPO DE USUÁRIO
        // ========================================================

        if (
                !tipoUsuarioEsperado.equals(
                        usuario.getTipoUsuario()
                )
        ) {

            return ResponseEntity
                    .status(403)
                    .body(
                            Map.of(
                                    "sucesso", false,
                                    "mensagem",
                                    "Tipo de usuário inválido"
                            )
                    );
        }


        // ========================================================
        // CONFERE BLOQUEIO
        // ========================================================

        if (
                usuarioAuthService
                        .usuarioEstaBloqueado(
                                usuario
                        )
        ) {

            return ResponseEntity
                    .status(403)
                    .body(
                            Map.of(
                                    "sucesso", false,
                                    "mensagem",
                                    "Usuário bloqueado"
                            )
                    );
        }


        // ========================================================
        // CONFERE SE USUÁRIO ESTÁ ATIVO
        // ========================================================

        if (
                !usuarioAuthService
                        .usuarioEstaAtivo(
                                usuario
                        )
        ) {

            return ResponseEntity
                    .status(403)
                    .body(
                            Map.of(
                                    "sucesso", false,
                                    "mensagem",
                                    "Usuário inativo"
                            )
                    );
        }


        // ========================================================
        // IDENTIFICA VÍNCULO DO SETOR ANTES DE CONSUMIR O CÓDIGO
        // ========================================================

        String nomeSetor = null;

        if ("SETOR".equals(tipoUsuarioEsperado)) {

            List<Setor> setores =
                    setorRepository.findAllByUsuarioId(usuario.getId());

            // Um usuário precisa ter exatamente um setor autorizado.
            if (setores.size() != 1 || setores.get(0).getNomeSetor() == null) {
                return ResponseEntity.status(403).body(Map.of(
                        "sucesso", false,
                        "mensagem", "Vínculo de setor ausente ou inválido"
                ));
            }

            nomeSetor = setores.get(0).getNomeSetor()
                    .trim()
                    .toUpperCase(Locale.ROOT);

            if (!List.of("FINANCEIRO", "OPERACIONAL", "CENTRAL")
                    .contains(nomeSetor)) {
                return ResponseEntity.status(403).body(Map.of(
                        "sucesso", false,
                        "mensagem", "Setor não autorizado"
                ));
            }
        }


        // ========================================================
        // VALIDA PIN
        // ========================================================

        if (
                !pinSegurancaService
                        .validarPin(
                                usuario.getId(),
                                pin
                        )
        ) {

            return registrarFalha(
                    usuario,
                    tipoTentativa,
                    "PIN incorreto ou expirado"
            );
        }


        // ========================================================
        // VALIDA E CONSOME CÓDIGO
        // ========================================================

        if (
                !codigoVerificacaoService
                        .validarEConsumirCodigo(
                                usuario.getId(),
                                codigo
                        )
        ) {

            return registrarFalha(
                    usuario,
                    tipoTentativa,
                    "Código de verificação incorreto ou expirado"
            );
        }


        // ========================================================
        // REGISTRA SUCESSO
        // ========================================================

        tentativaVerificacaoService
                .registrarTentativa(
                        usuario.getId(),
                        tipoTentativa,
                        true
                );


        // ========================================================
        // GERA JWT APÓS PIN + CÓDIGO CORRETOS
        // ========================================================

        String token =
                jwtService.gerarToken(
                        usuario
                );


        // ========================================================
        // RESPOSTA
        // ========================================================

        if ("SETOR".equals(tipoUsuarioEsperado)) {
            return ResponseEntity.ok(Map.of(
                    "sucesso", true,
                    "mensagem", "Verificação realizada com sucesso",
                    "tipoUsuario", "SETOR",
                    "setor", nomeSetor,
                    "nome", usuario.getNome(),
                    "token", token
            ));
        }

        return ResponseEntity.ok(Map.of(
                "sucesso", true,
                "mensagem", "Verificação realizada com sucesso",
                "tipoUsuario", "ADM",
                "nome", usuario.getNome(),
                "token", token
        ));
    }


    // ============================================================
    // REGISTRA FALHA / BLOQUEIA NA TERCEIRA
    // ============================================================

    private ResponseEntity<?> registrarFalha(
            UsuarioAuth usuario,
            String tipoTentativa,
            String mensagem
    ) {

        tentativaVerificacaoService
                .registrarTentativa(
                        usuario.getId(),
                        tipoTentativa,
                        false
                );


        int falhas =
                tentativaVerificacaoService
                        .contarFalhasConsecutivas(
                                usuario.getId(),
                                tipoTentativa
                        );


        // ========================================================
        // BLOQUEIA NA TERCEIRA TENTATIVA
        // ========================================================

        if (
                falhas >= 3
        ) {

            usuarioAuthService.bloquearUsuario(
                    usuario
            );


            return ResponseEntity
                    .status(403)
                    .body(
                            Map.of(
                                    "sucesso", false,
                                    "mensagem",
                                    "Conta bloqueada após 3 tentativas incorretas"
                            )
                    );
        }


        // ========================================================
        // TENTATIVAS RESTANTES
        // ========================================================

        int restantes =
                3 - falhas;


        return ResponseEntity
                .status(401)
                .body(
                        Map.of(
                                "sucesso", false,

                                "mensagem",
                                mensagem,

                                "tentativasRestantes",
                                restantes
                        )
                );
    }
}