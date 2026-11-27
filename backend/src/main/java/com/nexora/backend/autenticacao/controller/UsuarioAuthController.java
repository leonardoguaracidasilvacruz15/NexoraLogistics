package com.nexora.backend.autenticacao.controller;

import com.nexora.backend.autenticacao.dto.LoginRequest;
import com.nexora.backend.autenticacao.model.UsuarioAuth;
import com.nexora.backend.autenticacao.service.CodigoVerificacaoService;
import com.nexora.backend.infraestrutura.email.EmailService;
import com.nexora.backend.autenticacao.service.TentativaVerificacaoService;
import com.nexora.backend.autenticacao.service.UsuarioAuthService;
import jakarta.validation.Valid;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class UsuarioAuthController {

  private final UsuarioAuthService usuarioAuthService;
  private final com.nexora.backend.autenticacao.seguranca.SetorAutenticadoService setores;

  private final CodigoVerificacaoService codigoVerificacaoService;

  private final EmailService emailService;

  private final TentativaVerificacaoService tentativaVerificacaoService;

  public UsuarioAuthController(
      UsuarioAuthService usuarioAuthService,
      CodigoVerificacaoService codigoVerificacaoService,
      EmailService emailService,
      TentativaVerificacaoService tentativaVerificacaoService,
      com.nexora.backend.autenticacao.seguranca.SetorAutenticadoService setores) {

    this.usuarioAuthService = usuarioAuthService;
    this.setores = setores;

    this.codigoVerificacaoService = codigoVerificacaoService;

    this.emailService = emailService;

    this.tentativaVerificacaoService = tentativaVerificacaoService;
  }

  // ============================================================
  // LOGIN
  // ============================================================

  @PostMapping("/login")
  public ResponseEntity<?> login(@Valid @RequestBody LoginRequest dadosLogin) {

    String email = dadosLogin.email();

    String senha = dadosLogin.senha();

    // ========================================================
    // BUSCA USUÁRIO
    // ========================================================

    Optional<UsuarioAuth> usuarioEncontrado = usuarioAuthService.buscarPorEmail(email);

    if (usuarioEncontrado.isEmpty()) {

      return ResponseEntity.status(401)
          .body(Map.of("sucesso", false, "mensagem", "USUÁRIO NÃO ENCONTRADO"));
    }

    UsuarioAuth usuario = usuarioEncontrado.get();

    // ========================================================
    // VERIFICA SE A CONTA ESTÁ BLOQUEADA
    // ========================================================

    if (usuarioAuthService.usuarioEstaBloqueado(usuario)) {

      return ResponseEntity.status(403)
          .body(Map.of("sucesso", false, "mensagem", "Usuário bloqueado"));
    }

    // ========================================================
    // VERIFICA SENHA
    // ========================================================

    if (!usuarioAuthService.senhaCorreta(usuario, senha)) {

      // REGISTRA FALHA NO LOGIN

      tentativaVerificacaoService.registrarTentativa(usuario.getId(), "LOGIN", false);

      // CONTA AS FALHAS CONSECUTIVAS

      int falhas = tentativaVerificacaoService.contarFalhasConsecutivas(usuario.getId(), "LOGIN");

      // ====================================================
      // BLOQUEIA NA TERCEIRA FALHA
      // ====================================================

      if (falhas >= 3) {

        usuarioAuthService.bloquearUsuario(usuario);

        return ResponseEntity.status(403)
            .body(
                Map.of(
                    "sucesso", false, "mensagem", "Conta bloqueada após 3 tentativas incorretas"));
      }

      // AINDA NÃO ATINGIU 3 TENTATIVAS

      return ResponseEntity.status(401)
          .body(
              Map.of(
                  "sucesso",
                  false,
                  "mensagem",
                  "E-mail ou senha inválidos",
                  "tentativasRestantes",
                  3 - falhas));
    }

    // ========================================================
    // SENHA CORRETA
    // ========================================================

    tentativaVerificacaoService.registrarTentativa(usuario.getId(), "LOGIN", true);

    // ========================================================
    // GERA CÓDIGO DE VERIFICAÇÃO
    // ========================================================

    String setor =
        "SETOR".equals(usuario.getTipoUsuario()) ? setores.setor(usuario.getEmail()) : null;

    String codigo = codigoVerificacaoService.gerarCodigo(usuario.getId());

    // ========================================================
    // ENVIA CÓDIGO POR E-MAIL
    // ========================================================

    emailService.enviarCodigoVerificacao(usuario.getEmail(), codigo);

    // ========================================================
    // RESPOSTA
    // ========================================================

    Map<String, Object> resposta = new HashMap<>();

    resposta.put("sucesso", true);

    resposta.put("id", usuario.getId());

    resposta.put("nome", usuario.getNome());

    resposta.put("email", usuario.getEmail());

    resposta.put("tipoUsuario", usuario.getTipoUsuario());

    if (setor != null) resposta.put("setor", setor);
    return ResponseEntity.ok(resposta);
  }
}
