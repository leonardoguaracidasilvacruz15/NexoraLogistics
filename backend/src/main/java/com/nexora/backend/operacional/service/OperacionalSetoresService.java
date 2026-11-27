package com.nexora.backend.operacional.service;

import com.nexora.backend.setores.SetorRepository;
import com.nexora.backend.autenticacao.model.UsuarioAuth;
import com.nexora.backend.operacional.ComunicacaoSetor;
import com.nexora.backend.operacional.ComunicacaoSetorRepository;
import com.nexora.backend.operacional.dto.OperacionalSetorRequest;
import com.nexora.backend.operacional.dto.OperacionalSetorResponse;
import com.nexora.backend.autenticacao.repository.UsuarioAuthRepository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OperacionalSetoresService {

  private static final Set<String> SETORES_PERMITIDOS =
      Set.of("OPERACIONAL", "CENTRAL", "FINANCEIRO");

  private final ComunicacaoSetorRepository comunicacaoRepository;
  private final UsuarioAuthRepository usuarioRepository;
  private final SetorRepository setorRepository;

  // =========================================================
  // CONSTRUTOR
  // =========================================================

  public OperacionalSetoresService(
      ComunicacaoSetorRepository comunicacaoRepository,
      UsuarioAuthRepository usuarioRepository,
      SetorRepository setorRepository) {
    this.comunicacaoRepository = comunicacaoRepository;
    this.usuarioRepository = usuarioRepository;
    this.setorRepository = setorRepository;
  }

  // =========================================================
  // IDENTIFICAR FUNCIONÁRIO AUTENTICADO
  // =========================================================

  private UsuarioAuth buscarUsuario(String email) {

    return usuarioRepository
        .findByEmail(email)
        .orElseThrow(() -> new IllegalArgumentException("Usuário não encontrado."));
  }

  // =========================================================
  // IDENTIFICAR SETOR REAL
  // =========================================================

  private String identificarSetor(Long usuarioId) {
    var vinculos = setorRepository.findAllByUsuarioId(usuarioId);
    if (vinculos.size() != 1
        || vinculos.get(0).getNomeSetor() == null
        || !"OPERACIONAL".equals(vinculos.get(0).getNomeSetor().trim().toUpperCase(Locale.ROOT)))
      throw new org.springframework.web.server.ResponseStatusException(
          org.springframework.http.HttpStatus.FORBIDDEN,
          "Usuário não pertence ao setor OPERACIONAL");
    return "OPERACIONAL";
  }

  @Transactional
  public OperacionalSetorResponse enviar(String email, OperacionalSetorRequest request) {

    UsuarioAuth usuario = buscarUsuario(email);

    String origem = identificarSetor(usuario.getId());

    String destino = request.setorDestino().trim().toUpperCase(Locale.ROOT);

    if (!SETORES_PERMITIDOS.contains(destino)) {
      throw new IllegalArgumentException("Setor de destino inválido.");
    }

    if (origem.equals(destino)) {
      throw new IllegalArgumentException("Selecione um setor de destino diferente.");
    }

    ComunicacaoSetor comunicacao = new ComunicacaoSetor();

    comunicacao.setRemetenteUsuarioId(usuario.getId());
    comunicacao.setSetorOrigem(origem);
    comunicacao.setSetorDestino(destino);
    comunicacao.setAssunto(request.assunto().trim());
    comunicacao.setMensagem(request.mensagem().trim());
    comunicacao.setCriadoEm(LocalDateTime.now());

    return OperacionalSetorResponse.from(comunicacaoRepository.save(comunicacao));
  }

  // =========================================================
  // MENSAGENS RECEBIDAS PELO SETOR
  // =========================================================

  @Transactional(readOnly = true)
  public List<OperacionalSetorResponse> recebidas(String email) {

    UsuarioAuth usuario = buscarUsuario(email);

    String setor = identificarSetor(usuario.getId());

    return comunicacaoRepository.findBySetorDestinoIgnoreCaseOrderByCriadoEmDesc(setor).stream()
        .map(OperacionalSetorResponse::from)
        .toList();
  }

  // =========================================================
  // MENSAGENS ENVIADAS PELO FUNCIONÁRIO
  // =========================================================

  @Transactional(readOnly = true)
  public List<OperacionalSetorResponse> enviadas(String email) {

    UsuarioAuth usuario = buscarUsuario(email);

    // GARANTIR VÍNCULO COM SETOR AUTORIZADO
    identificarSetor(usuario.getId());

    return comunicacaoRepository
        .findByRemetenteUsuarioIdOrderByCriadoEmDesc(usuario.getId())
        .stream()
        .map(OperacionalSetorResponse::from)
        .toList();
  }
}
