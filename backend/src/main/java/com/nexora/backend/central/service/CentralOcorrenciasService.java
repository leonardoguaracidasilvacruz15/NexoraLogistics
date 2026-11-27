package com.nexora.backend.central.service;

import com.nexora.backend.atendimento.*;
import com.nexora.backend.motorista.cadastro.CadastroMotoristaRepository;
import com.nexora.backend.central.dto.*;
import com.nexora.backend.compartilhado.atendimento.*;
import com.nexora.backend.contratacao.ContratacaoRepository;
import com.nexora.backend.motorista.servicos.ServicosRepository;
import com.nexora.backend.operacional.ComunicacaoSetor;
import com.nexora.backend.operacional.ComunicacaoSetorRepository;
import com.nexora.backend.rastreamento.*;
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
public class CentralOcorrenciasService {
  private final AtendimentoRepository atendimentos;
  private final CadastroMotoristaRepository motoristas;
  private final UsuarioAuthRepository usuarios;
  private final AtendimentoEventoRepository eventos;
  private final ServicosRepository servicos;
  private final ContratacaoRepository contratacoes;
  private final RastreamentoRepository rastreamentos;
  private final LocalizacaoService localizacao;
  private final ComunicacaoSetorRepository comunicacoes;
  private final SetorAutenticadoService autenticado;

  public CentralOcorrenciasService(
      AtendimentoRepository a,
      CadastroMotoristaRepository m,
      UsuarioAuthRepository u,
      AtendimentoEventoRepository e,
      ServicosRepository s,
      ContratacaoRepository c,
      RastreamentoRepository r,
      LocalizacaoService l,
      ComunicacaoSetorRepository co,
      SetorAutenticadoService au) {
    atendimentos = a;
    motoristas = m;
    usuarios = u;
    eventos = e;
    servicos = s;
    contratacoes = c;
    rastreamentos = r;
    localizacao = l;
    comunicacoes = co;
    autenticado = au;
  }

  private boolean permitido(Atendimento a) {
    String t = a.getTipo() == null ? "" : a.getTipo().trim().toUpperCase(Locale.ROOT);
    return usuarios
            .findById(a.getUsuarioId())
            .map(u -> "MOTORISTA".equals(u.getTipoUsuario()))
            .orElse(false)
        && !"OCORRENCIA_OPERACIONAL".equals(t)
        && (t.startsWith("OCORRENCIA")
            || Set.of("ACIDENTE", "ROUBO", "ERRO_ROTA", "ERRO_DE_ROTA", "REBOQUE", "PANE_MECANICA")
                .contains(t));
  }

  private Atendimento entidade(Long id) {
    return atendimentos
        .findById(id)
        .filter(this::permitido)
        .orElseThrow(
            () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ocorrência não encontrada"));
  }

  public List<CentralOcorrenciaResponse> listar() {
    return atendimentos
        .findAll(
            org.springframework.data.domain.Sort.by(
                org.springframework.data.domain.Sort.Direction.DESC, "criadoEm"))
        .stream()
        .filter(this::permitido)
        .map(this::montar)
        .toList();
  }

  public CentralOcorrenciaResponse buscar(Long id) {
    return montar(entidade(id));
  }

  private CentralOcorrenciaResponse montar(Atendimento a) {
    var u = usuarios.findById(a.getUsuarioId()).orElseThrow();
    var m =
        motoristas
            .findByUsuarioId(u.getId())
            .orElseThrow(
                () -> new ResponseStatusException(HttpStatus.CONFLICT, "Motorista ausente"));
    var s =
        servicos
            .findFirstByMotoristaIdAndStatusInOrderByAtualizadoEmDesc(
                m.getId(), List.of("ACEITO", "EM_VIAGEM"))
            .orElse(null);
    var c = s == null ? null : contratacoes.findById(s.getContratacaoId()).orElse(null);
    var r = s == null ? null : rastreamentos.findByContratacaoId(s.getContratacaoId()).orElse(null);
    var hist =
        eventos.findByAtendimentoIdOrderByCriadoEmAscIdAsc(a.getId()).stream().filter(HistoricoStatus::relevante)
            .map(
                e ->
                    new CentralOcorrenciaResponse.Historico(
                        e.getId(), e.getCriadoEm(), e.getAcao(), e.getMensagem()))
            .toList();
    String tipo = "ERRO_ROTA".equals(a.getTipo()) ? "ERRO_DE_ROTA" : a.getTipo();
    String status =
        "RESOLVIDA".equals(a.getStatus())
            ? "RESOLVIDO"
            : "ABERTA".equals(a.getStatus()) ? "ATENCAO" : a.getStatus();
    return new CentralOcorrenciaResponse(
        a.getId(),
        "OCO-" + a.getId(),
        u.getNome(),
        m.getCpf(),
        m.getTelefone(),
        null,
        null,
        tipo,
        a.getCriadoEm(),
        r == null
            ? "Localização indisponível"
            : localizacao.obterLocalizacaoAproximada(r.getLatitude(), r.getLongitude()),
        c == null ? null : c.getOrigemCidade() + " → " + c.getDestinoCidade(),
        c == null ? null : c.getDescricaoCarga(),
        a.getDescricao(),
        status,
        eventos.existsByAtendimentoIdAndAcao(a.getId(), "ENCAMINHADA_OPERACIONAL"),
        hist);
  }

  @Transactional
  public CentralOcorrenciaResponse responder(
      Long id, CentralOcorrenciaRequest.Resposta request, String email) {
    var a = atualizar(id);
    registrar(a, "RESPOSTA", request.mensagem().trim(), email);
    return montar(a);
  }

  @Transactional
  public CentralOcorrenciaResponse status(
      Long id, CentralOcorrenciaRequest.Status request, String email) {
    var a = atualizar(id);
    String anterior = a.getStatus();
    if(HistoricoStatus.iguais(anterior,request.status()))return montar(a);
    a.setStatus(request.status());
    a.setAtualizadoEm(LocalDateTime.now());
    atendimentos.save(a);
    registrar(a, "STATUS", anterior + " → " + request.status(), email);
    return montar(a);
  }

  @Transactional
  public CentralOcorrenciaResponse encaminhar(Long id, boolean reboque, String email) {
    var a = atualizar(id);
    if (reboque && !eventos.existsByAtendimentoIdAndAcao(id,"ENCAMINHADA_REBOQUE")) {
      a.setTipo("REBOQUE");a.setAtualizadoEm(LocalDateTime.now());atendimentos.save(a);
      registrar(a,"ENCAMINHADA_REBOQUE","Solicitação de reboque enviada diretamente ao Operacional",email);
    }
    if (!eventos.existsByAtendimentoIdAndAcao(id,"ENCAMINHADA_OPERACIONAL")) {
      var op=new Atendimento();op.setUsuarioId(autenticado.usuario(email).getId());op.setTipo("OCORRENCIA_OPERACIONAL");
      op.setAssunto(a.getAssunto());op.setDescricao("Encaminhada da Central: OCO-"+id+"\n"+a.getDescricao());
      op.setStatus("ABERTA");op.setCriadoEm(LocalDateTime.now());op.setAtualizadoEm(LocalDateTime.now());atendimentos.save(op);
      eventos.save(new AtendimentoEvento(op.getId(),autenticado.usuario(email).getId(),"ORIGEM_CENTRAL",Long.toString(id)));
      var aviso=new ComunicacaoSetor();aviso.setRemetenteUsuarioId(autenticado.usuario(email).getId());aviso.setSetorOrigem("CENTRAL");aviso.setSetorDestino("OPERACIONAL");
      aviso.setAssunto((reboque?"Reboque solicitado — ":"Ocorrência ")+"OCO-"+id);
      aviso.setMensagem(reboque?"A Central encaminhou uma solicitação de reboque para atendimento pelo Operacional.":"Ocorrência encaminhada para tratamento operacional.");
      aviso.setCriadoEm(LocalDateTime.now());comunicacoes.save(aviso);
      registrar(a,"ENCAMINHADA_OPERACIONAL","Encaminhamento confirmado pela Central",email);
    }
    return montar(a);
  }

  private void registrar(Atendimento a, String acao, String mensagem, String email) {
    eventos.save(
        new AtendimentoEvento(a.getId(), autenticado.usuario(email).getId(), acao, mensagem));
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
