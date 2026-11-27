package com.nexora.backend.central.service;

import com.nexora.backend.atendimento.*;
import com.nexora.backend.motorista.cadastro.CadastroMotoristaRepository;
import com.nexora.backend.central.dto.*;
import com.nexora.backend.compartilhado.atendimento.*;
import com.nexora.backend.autenticacao.repository.UsuarioAuthRepository;
import com.nexora.backend.autenticacao.seguranca.SetorAutenticadoService;
import java.time.LocalDateTime;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional(readOnly = true)
public class CentralMotoristaService {
  private final AtendimentoRepository atendimentos;
  private final CadastroMotoristaRepository pessoas;
  private final UsuarioAuthRepository usuarios;
  private final AtendimentoEventoRepository eventos;
  private final SetorAutenticadoService autenticado;

  public CentralMotoristaService(
      AtendimentoRepository a,
      CadastroMotoristaRepository p,
      UsuarioAuthRepository u,
      AtendimentoEventoRepository e,
      SetorAutenticadoService s) {
    atendimentos = a;
    pessoas = p;
    usuarios = u;
    eventos = e;
    autenticado = s;
  }

  private boolean permitido(Atendimento a) {
    boolean perfil =
        usuarios
            .findById(a.getUsuarioId())
            .map(u -> "MOTORISTA".equals(u.getTipoUsuario()))
            .orElse(false);
    String tipo = a.getTipo() == null ? "" : a.getTipo().trim().toUpperCase(Locale.ROOT);
    // Original requests stay visible in Motoristas; only internal forwarding copies are excluded.
    return perfil && !"OCORRENCIA_OPERACIONAL".equals(tipo);
  }

  private Atendimento entidade(Long id) {
    return atendimentos
        .findById(id)
        .filter(this::permitido)
        .orElseThrow(
            () ->
                new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Atendimento não encontrado neste perfil"));
  }

  public List<CentralMotoristaAtendimentoResponse> listar() {
    return atendimentos
        .findAll(
            org.springframework.data.domain.Sort.by(
                org.springframework.data.domain.Sort.Direction.DESC, "criadoEm"))
        .stream()
        .filter(this::permitido)
        .map(this::montar)
        .toList();
  }

  public CentralMotoristaAtendimentoResponse buscar(Long id) {
    return montar(entidade(id));
  }

  private CentralMotoristaAtendimentoResponse montar(Atendimento a) {
    var u = usuarios.findById(a.getUsuarioId()).orElseThrow();
    var p =
        pessoas
            .findByUsuarioId(u.getId())
            .orElseThrow(
                () ->
                    new ResponseStatusException(
                        HttpStatus.CONFLICT, "Cadastro do remetente ausente"));
    String resposta =
        eventos
            .findFirstByAtendimentoIdAndAcaoOrderByCriadoEmDescIdDesc(a.getId(), "RESPOSTA")
            .map(evento -> evento.getMensagem())
            .orElse(null);
    return new CentralMotoristaAtendimentoResponse(
        a.getId(),
        p.getId(),
        u.getNome(),
        p.getCpf(),
        p.getTelefone(),
        u.getEmail(),
        a.getAssunto(),
        a.getTipo(),
        a.getDescricao(),
        resposta,
        a.getStatus(),
        a.getCriadoEm());
  }

  @Transactional
  public CentralMotoristaAtendimentoResponse responder(
      Long id, CentralMotoristaRespostaRequest request, String email) {
    var a = atualizar(id);
    if ("FINALIZADO".equals(a.getStatus()))
      throw new ResponseStatusException(HttpStatus.CONFLICT, "Atendimento finalizado");
    eventos.save(
        new AtendimentoEvento(
            id, autenticado.usuario(email).getId(), "RESPOSTA", request.mensagem().trim()));
    a.setStatus("RESPONDIDO");
    a.setAtualizadoEm(LocalDateTime.now());
    atendimentos.save(a);
    return montar(a);
  }

  private Atendimento atualizar(Long id) {
    return atendimentos
        .buscarParaAtualizar(id)
        .filter(this::permitido)
        .orElseThrow(
            () ->
                new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Atendimento não encontrado neste perfil"));
  }
}
