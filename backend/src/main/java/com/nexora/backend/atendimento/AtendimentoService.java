package com.nexora.backend.atendimento;

import java.time.LocalDateTime;
import java.util.List;
import org.springframework.core.io.Resource;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
public class AtendimentoService {

  private final AtendimentoRepository atendimentoRepository;
  private final com.nexora.backend.compartilhado.atendimento.AtendimentoEventoRepository eventos;

  private final AtendimentoArquivoService atendimentoArquivoService;

  // ============================================================
  // CONSTRUTOR
  // ============================================================

  public AtendimentoService(
      AtendimentoRepository atendimentoRepository,
      AtendimentoArquivoService atendimentoArquivoService,
      com.nexora.backend.compartilhado.atendimento.AtendimentoEventoRepository eventos) {

    this.atendimentoRepository = atendimentoRepository;
    this.eventos = eventos;

    this.atendimentoArquivoService = atendimentoArquivoService;
  }

  // ============================================================
  // CRIAR ATENDIMENTO
  // ============================================================

  @Transactional
  public AtendimentoResponse criar(
      Long usuarioId, AtendimentoRequest request, MultipartFile arquivo) {

    Atendimento atendimento = new Atendimento();

    // ========================================================
    // USUÁRIO AUTENTICADO
    // ========================================================

    atendimento.setUsuarioId(usuarioId);

    // ========================================================
    // DADOS DO ATENDIMENTO
    // ========================================================

    atendimento.setTipo(request.getTipo());

    atendimento.setAssunto(request.getAssunto());

    atendimento.setDescricao(request.getDescricao());

    // ========================================================
    // ARQUIVO OPCIONAL
    // ========================================================

    if (arquivo != null && !arquivo.isEmpty()) {

      String nomeArquivo = atendimentoArquivoService.salvar(arquivo);

      atendimento.setArquivoUrl(nomeArquivo);
    }

    // ========================================================
    // STATUS
    // ========================================================

    atendimento.setStatus("EM_ANDAMENTO");

    // ========================================================
    // DATAS
    // ========================================================

    LocalDateTime agora = LocalDateTime.now();

    atendimento.setCriadoEm(agora);

    atendimento.setAtualizadoEm(agora);

    // ========================================================
    // SALVAR
    // ========================================================

    Atendimento salvo = atendimentoRepository.save(atendimento);

    return new AtendimentoResponse(salvo);
  }

  // ============================================================
  // LISTAR ATENDIMENTOS DO USUÁRIO
  // ============================================================

  public List<AtendimentoResponse> listarPorUsuario(Long usuarioId) {

    return atendimentoRepository.findByUsuarioIdOrderByCriadoEmDesc(usuarioId).stream()
        .map(this::comResposta)
        .toList();
  }

  // ============================================================
  // LISTAR POR USUÁRIO E STATUS
  // ============================================================

  public List<AtendimentoResponse> listarPorUsuarioEStatus(Long usuarioId, String status) {

    return atendimentoRepository
        .findByUsuarioIdAndStatusOrderByCriadoEmDesc(usuarioId, status)
        .stream()
        .map(this::comResposta)
        .toList();
  }

  // ============================================================
  // BUSCAR ARQUIVO DO PRÓPRIO USUÁRIO
  // ============================================================

  public ArquivoAtendimento buscarArquivo(Long usuarioId, Long atendimentoId) {

    Atendimento atendimento =
        atendimentoRepository
            .findByIdAndUsuarioId(atendimentoId, usuarioId)
            .orElseThrow(() -> new IllegalArgumentException("Atendimento não encontrado."));

    String nomeArquivo = atendimento.getArquivoUrl();

    if (nomeArquivo == null || nomeArquivo.isBlank()) {

      throw new IllegalArgumentException("Este atendimento não possui arquivo.");
    }

    Resource resource = atendimentoArquivoService.carregar(nomeArquivo);

    MediaType mediaType = atendimentoArquivoService.detectarTipo(nomeArquivo);

    return new ArquivoAtendimento(resource, mediaType, nomeArquivo);
  }

  // ============================================================
  // OBJETO DO ARQUIVO
  // ============================================================

  private AtendimentoResponse comResposta(Atendimento a) {
    var r = new AtendimentoResponse(a);
    eventos
        .findFirstByAtendimentoIdAndAcaoOrderByCriadoEmDescIdDesc(a.getId(), "RESPOSTA")
        .ifPresent(e -> r.setRespostaCentral(e.getMensagem()));
    return r;
  }

  public record ArquivoAtendimento(Resource resource, MediaType mediaType, String nomeArquivo) {}
}
