package com.nexora.backend.operacional.service;

import com.nexora.backend.atendimento.Atendimento;
import com.nexora.backend.atendimento.AtendimentoRepository;
import com.nexora.backend.autenticacao.model.UsuarioAuth;
import com.nexora.backend.operacional.dto.OperacionalOcorrenciaRequest;
import com.nexora.backend.operacional.dto.OperacionalOcorrenciaResponse;
import com.nexora.backend.autenticacao.repository.UsuarioAuthRepository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OperacionalOcorrenciasService {

  private static final String TIPO = "OCORRENCIA_OPERACIONAL";

  private static final String ABERTA = "ABERTA";
  private static final String EM_ANDAMENTO = "EM_ANDAMENTO";
  private static final String RESOLVIDA = "RESOLVIDA";

  private static final Set<String> STATUS_VALIDOS =
      Set.of(ABERTA, EM_ANDAMENTO, RESOLVIDA, "CRITICO", "ATENCAO", "RESOLVIDO");

  private final com.nexora.backend.rastreamento.LocalizacaoService localidades;
  private final AtendimentoRepository atendimentoRepository;
  private final com.nexora.backend.compartilhado.atendimento.AtendimentoEventoRepository eventos;
  private final com.nexora.backend.motorista.cadastro.CadastroMotoristaRepository motoristas;
  private final com.nexora.backend.motorista.servicos.ServicosRepository servicos;
  private final com.nexora.backend.contratacao.ContratacaoRepository contratacoes;
  private final com.nexora.backend.rastreamento.RastreamentoRepository rastreamentos;
  private final com.nexora.backend.operacional.ComunicacaoSetorRepository comunicacoes;
  private final UsuarioAuthRepository usuarioAuthRepository;

  // =========================================================
  // CONSTRUTOR
  // =========================================================

  public OperacionalOcorrenciasService(
      AtendimentoRepository atendimentoRepository,
      UsuarioAuthRepository usuarioAuthRepository,
      com.nexora.backend.compartilhado.atendimento.AtendimentoEventoRepository eventos,
      com.nexora.backend.motorista.cadastro.CadastroMotoristaRepository motoristas,
      com.nexora.backend.motorista.servicos.ServicosRepository servicos,
      com.nexora.backend.contratacao.ContratacaoRepository contratacoes,
      com.nexora.backend.rastreamento.RastreamentoRepository rastreamentos,
      com.nexora.backend.operacional.ComunicacaoSetorRepository comunicacoes,
      com.nexora.backend.rastreamento.LocalizacaoService localidades) {
    this.localidades=localidades;
    this.atendimentoRepository = atendimentoRepository;
    this.usuarioAuthRepository = usuarioAuthRepository;
    this.eventos = eventos;
    this.motoristas = motoristas;
    this.servicos = servicos;
    this.contratacoes = contratacoes;
    this.rastreamentos = rastreamentos;
    this.comunicacoes = comunicacoes;
  }

  // =========================================================
  // IDENTIFICAR USUÁRIO AUTENTICADO
  // =========================================================

  @Transactional(readOnly = true)
  public Long buscarUsuarioId(String email) {

    UsuarioAuth usuario =
        usuarioAuthRepository
            .findByEmail(email)
            .orElseThrow(() -> new IllegalArgumentException("Usuário autenticado não encontrado."));

    return usuario.getId();
  }

  // =========================================================
  // LISTAR OCORRÊNCIAS
  // =========================================================

  @Transactional(readOnly = true)
  public List<OperacionalOcorrenciaResponse> listarTodas() {

    return atendimentoRepository.findAll(Sort.by(Sort.Direction.DESC, "criadoEm")).stream()
        .filter(this::ehOcorrenciaOperacional)
        .map(this::montar)
        .toList();
  }

  // =========================================================
  // LISTAR POR STATUS
  // =========================================================

  @Transactional(readOnly = true)
  public List<OperacionalOcorrenciaResponse> listarPorStatus(String status) {

    validarStatus(status);

    return listarTodas().stream().filter(ocorrencia -> status.equals(ocorrencia.status())).toList();
  }

  // =========================================================
  // CONSULTAR POR ID
  // =========================================================

  @Transactional(readOnly = true)
  public OperacionalOcorrenciaResponse buscarPorId(Long id) {

    return montar(buscarOcorrencia(id));
  }

  // =========================================================
  // REGISTRAR OCORRÊNCIA
  // =========================================================

  @Transactional
  public OperacionalOcorrenciaResponse registrar(
      Long usuarioId, OperacionalOcorrenciaRequest request) {

    Atendimento ocorrencia = new Atendimento();

    ocorrencia.setUsuarioId(usuarioId);
    ocorrencia.setClienteId(null);

    ocorrencia.setTipo(TIPO);
    ocorrencia.setAssunto(request.assunto().trim());
    ocorrencia.setDescricao(request.descricao().trim());

    ocorrencia.setStatus(ABERTA);
    ocorrencia.setArquivoUrl(null);

    LocalDateTime agora = LocalDateTime.now();

    ocorrencia.setCriadoEm(agora);
    ocorrencia.setAtualizadoEm(agora);

    Atendimento salva = atendimentoRepository.save(ocorrencia);

    return montar(salva);
  }

  // =========================================================
  // INICIAR TRATAMENTO
  // =========================================================

  @Transactional
  public OperacionalOcorrenciaResponse iniciarTratamento(Long id) {

    Atendimento ocorrencia = buscarOcorrencia(id);

    if (!ABERTA.equals(ocorrencia.getStatus())) {
      throw new IllegalStateException("Somente ocorrências abertas podem iniciar tratamento.");
    }

    ocorrencia.setStatus(EM_ANDAMENTO);
    ocorrencia.setAtualizadoEm(LocalDateTime.now());

    return montar(atendimentoRepository.save(ocorrencia));
  }

  // =========================================================
  // RESOLVER OCORRÊNCIA
  // =========================================================

  @Transactional
  public OperacionalOcorrenciaResponse resolver(Long id) {

    Atendimento ocorrencia = buscarOcorrencia(id);

    if (!EM_ANDAMENTO.equals(ocorrencia.getStatus())) {
      throw new IllegalStateException("A ocorrência precisa estar em andamento.");
    }

    ocorrencia.setStatus(RESOLVIDA);
    ocorrencia.setAtualizadoEm(LocalDateTime.now());

    return montar(atendimentoRepository.save(ocorrencia));
  }

  // =========================================================
  // REABRIR OCORRÊNCIA
  // =========================================================

  @Transactional
  public OperacionalOcorrenciaResponse reabrir(Long id) {

    Atendimento ocorrencia = buscarOcorrencia(id);

    if (!RESOLVIDA.equals(ocorrencia.getStatus())) {
      throw new IllegalStateException("Somente ocorrências resolvidas podem ser reabertas.");
    }

    ocorrencia.setStatus(ABERTA);
    ocorrencia.setAtualizadoEm(LocalDateTime.now());

    return montar(atendimentoRepository.save(ocorrencia));
  }

  // =========================================================
  // AUXILIARES
  // =========================================================

  private Atendimento buscarOcorrencia(Long id) {

    Atendimento atendimento =
        atendimentoRepository
            .findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Ocorrência não encontrada."));

    if (!ehOcorrenciaOperacional(atendimento)) {
      throw new IllegalArgumentException("Ocorrência não encontrada.");
    }

    return atendimento;
  }

  private boolean ehOcorrenciaOperacional(Atendimento atendimento) {

    return TIPO.equals(atendimento.getTipo());
  }

  private void validarStatus(String status) {

    if (!STATUS_VALIDOS.contains(status)) {
      throw new IllegalArgumentException("Status de ocorrência inválido.");
    }
  }

  private OperacionalOcorrenciaResponse montar(Atendimento a) {
    var origem =
        eventos.findFirstByAtendimentoIdAndAcaoOrderByCriadoEmDescIdDesc(
            a.getId(), "ORIGEM_CENTRAL");
    Atendimento fonte =
        origem
            .map(e -> atendimentoRepository.findById(Long.valueOf(e.getMensagem())).orElse(a))
            .orElse(a);
    var m = motoristas.findByUsuarioId(fonte.getUsuarioId()).orElse(null);
    var u = m == null ? null : usuarioAuthRepository.findById(m.getUsuarioId()).orElse(null);
    var viagem =
        m == null
            ? null
            : servicos
                .findFirstByMotoristaIdAndStatusInOrderByAtualizadoEmDesc(
                    m.getId(), java.util.List.of("ACEITO", "EM_VIAGEM"))
                .orElse(null);
    var c = viagem == null ? null : contratacoes.findById(viagem.getContratacaoId()).orElse(null);
    var r =
        viagem == null
            ? null
            : rastreamentos.findByContratacaoId(viagem.getContratacaoId()).orElse(null);
    String local =
        r == null ? "Localização indisponível" : localidades.obterLocalizacaoAproximada(r.getLatitude(),r.getLongitude());
    var hist =
        eventos.findByAtendimentoIdOrderByCriadoEmAscIdAsc(a.getId()).stream().filter(com.nexora.backend.compartilhado.atendimento.HistoricoStatus::relevante)
            .map(
                e ->
                    new OperacionalOcorrenciaResponse.Historico(
                        e.getId(), e.getCriadoEm(), e.getAcao(), e.getMensagem()))
            .toList();
    return new OperacionalOcorrenciaResponse(
        a.getId(),
        a.getUsuarioId(),
        fonte.getTipo(),
        a.getAssunto(),
        a.getDescricao(),
        a.getStatus(),
        a.getCriadoEm(),
        a.getAtualizadoEm(),
        "OCO-" + a.getId(),
        u == null ? "Não informado" : u.getNome(),
        m == null ? null : m.getCpf(),
        m == null ? null : m.getTelefone(),
        null,
        null,
        fonte.getCriadoEm(),
        local,
        c == null ? null : c.getOrigemCidade() + " → " + c.getDestinoCidade(),
        c == null ? null : c.getDescricaoCarga(),
        fonte.getDescricao(),
        hist);
  }

  @Transactional
  public OperacionalOcorrenciaResponse responder(Long id, String mensagem, String email) {
    var a = buscarOcorrencia(id);
    Long autor = buscarUsuarioId(email);
    eventos.save(
        new com.nexora.backend.compartilhado.atendimento.AtendimentoEvento(
            id, autor, "RESPOSTA", mensagem.trim()));
    var agora=LocalDateTime.now();a.setAtualizadoEm(agora);atendimentoRepository.save(a);
    eventos.findFirstByAtendimentoIdAndAcaoOrderByCriadoEmDescIdDesc(id,"ORIGEM_CENTRAL").ifPresent(e->{
      var fonte=atendimentoRepository.buscarParaAtualizar(Long.valueOf(e.getMensagem())).orElseThrow();
      eventos.save(new com.nexora.backend.compartilhado.atendimento.AtendimentoEvento(fonte.getId(),autor,"RESPOSTA",mensagem.trim()));
      fonte.setAtualizadoEm(agora);atendimentoRepository.save(fonte);
    });
    return montar(a);
  }

  @Transactional
  public OperacionalOcorrenciaResponse atualizarStatus(Long id, String status, String email) {
    validarStatus(status);
    var a=atendimentoRepository.buscarParaAtualizar(id).filter(this::ehOcorrenciaOperacional).orElseThrow(()->new IllegalArgumentException("Ocorrência não encontrada."));
    String anterior=a.getStatus();
    if(com.nexora.backend.compartilhado.atendimento.HistoricoStatus.iguais(anterior,status))return montar(a);
    var agora=LocalDateTime.now();Long autor=buscarUsuarioId(email);
    a.setStatus(status);a.setAtualizadoEm(agora);atendimentoRepository.save(a);
    eventos.save(new com.nexora.backend.compartilhado.atendimento.AtendimentoEvento(id,autor,"STATUS",anterior+" → "+status));
    eventos.findFirstByAtendimentoIdAndAcaoOrderByCriadoEmDescIdDesc(id,"ORIGEM_CENTRAL").ifPresent(e->{
      var fonte=atendimentoRepository.buscarParaAtualizar(Long.valueOf(e.getMensagem())).orElseThrow();
      String statusFonte=fonte.getStatus();
      if(!com.nexora.backend.compartilhado.atendimento.HistoricoStatus.iguais(statusFonte,status)){
        fonte.setStatus(status);fonte.setAtualizadoEm(agora);atendimentoRepository.save(fonte);
        eventos.save(new com.nexora.backend.compartilhado.atendimento.AtendimentoEvento(fonte.getId(),autor,"STATUS",statusFonte+" → "+status));
      }
    });
    return montar(a);
  }

  @Transactional
  public OperacionalOcorrenciaResponse encaminharReboque(Long id, String email) {
    var a = buscarOcorrencia(id);
    if (eventos.existsByAtendimentoIdAndAcao(id, "ENCAMINHADA_REBOQUE"))
      throw new IllegalStateException("Ocorrência já encaminhada");
    Long autor = buscarUsuarioId(email);
    eventos.save(
        new com.nexora.backend.compartilhado.atendimento.AtendimentoEvento(
            id, autor, "ENCAMINHADA_REBOQUE", "Solicitação de reboque encaminhada à Central"));
    var aviso = new com.nexora.backend.operacional.ComunicacaoSetor();
    aviso.setRemetenteUsuarioId(autor);
    aviso.setSetorOrigem("OPERACIONAL");
    aviso.setSetorDestino("CENTRAL");
    aviso.setAssunto("Solicitação de reboque OCO-" + id);
    aviso.setMensagem(a.getDescricao().substring(0, Math.min(2000, a.getDescricao().length())));
    aviso.setCriadoEm(LocalDateTime.now());
    comunicacoes.save(aviso);
    return montar(a);
  }
}
