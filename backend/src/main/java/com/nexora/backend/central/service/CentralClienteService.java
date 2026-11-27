package com.nexora.backend.central.service;

import com.nexora.backend.atendimento.*;
import com.nexora.backend.cliente.cadastro.ClienteRepository;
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
public class CentralClienteService {
  private final com.nexora.backend.financeiro.tickets.TicketFinanceiroService tickets;
  private final AtendimentoRepository atendimentos;
  private final ClienteRepository pessoas;
  private final UsuarioAuthRepository usuarios;
  private final AtendimentoEventoRepository eventos;
  private final SetorAutenticadoService autenticado;

  public CentralClienteService(
      AtendimentoRepository a,
      ClienteRepository p,
      UsuarioAuthRepository u,
      AtendimentoEventoRepository e,
      SetorAutenticadoService s,com.nexora.backend.financeiro.tickets.TicketFinanceiroService tickets) {
    this.tickets=tickets;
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
            .map(u -> "CLIENTE".equals(u.getTipoUsuario()))
            .orElse(false);
    return perfil;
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

  public List<CentralClienteAtendimentoResponse> listar() {
    return atendimentos
        .findAll(
            org.springframework.data.domain.Sort.by(
                org.springframework.data.domain.Sort.Direction.DESC, "criadoEm"))
        .stream()
        .filter(this::permitido)
        .map(this::montar)
        .toList();
  }

  public CentralClienteAtendimentoResponse buscar(Long id) {
    return montar(entidade(id));
  }

  private CentralClienteAtendimentoResponse montar(Atendimento a) {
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
    return new CentralClienteAtendimentoResponse(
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
        a.getCriadoEm(),tickets.ticketDoAtendimento(a.getId()));
  }

  @Transactional
  public CentralClienteAtendimentoResponse responder(
      Long id, CentralClienteRespostaRequest request, String email) {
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

  @Transactional
  public CentralClienteAtendimentoResponse encaminharFinanceiro(Long id,String email){
    entidade(id);tickets.encaminharAtendimento(id,email);return montar(entidade(id));
  }
}
