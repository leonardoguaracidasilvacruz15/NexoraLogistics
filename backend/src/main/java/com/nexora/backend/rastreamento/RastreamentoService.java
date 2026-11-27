package com.nexora.backend.rastreamento;

import com.nexora.backend.cliente.cadastro.Cliente;
import com.nexora.backend.cliente.cadastro.ClienteRepository;
import com.nexora.backend.motorista.cadastro.CadastroMotoristaRepository;
import com.nexora.backend.motorista.cadastro.Motorista;
import com.nexora.backend.contratacao.Contratacao;
import com.nexora.backend.contratacao.ContratacaoRepository;
import com.nexora.backend.motorista.servicos.Servicos;
import com.nexora.backend.motorista.servicos.ServicosRepository;
import jakarta.transaction.Transactional;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class RastreamentoService {

  private final RotasPlanejadasService rotas;
  private final RastreamentoRepository rastreamentoRepository;

  private final ServicosRepository servicosRepository;

  private final CadastroMotoristaRepository motoristaRepository;

  private final ClienteRepository clienteRepository;

  private final ContratacaoRepository contratacaoRepository;

  private final LocalizacaoService localizacaoService;

  // =========================================================
  // CONSTRUTOR / INJEÇÃO DE DEPENDÊNCIAS
  // =========================================================

  public RastreamentoService(
      RastreamentoRepository rastreamentoRepository,
      ServicosRepository servicosRepository,
      CadastroMotoristaRepository motoristaRepository,
      ClienteRepository clienteRepository,
      ContratacaoRepository contratacaoRepository,
      LocalizacaoService localizacaoService,RotasPlanejadasService rotas) {
    this.rotas=rotas;

    this.rastreamentoRepository = rastreamentoRepository;

    this.servicosRepository = servicosRepository;

    this.motoristaRepository = motoristaRepository;

    this.clienteRepository = clienteRepository;

    this.contratacaoRepository = contratacaoRepository;

    this.localizacaoService = localizacaoService;
  }

  // =========================================================
  // MOTORISTA - ATUALIZAR POSIÇÃO
  // =========================================================

  @Transactional
  public RastreamentoInternoResponse atualizarPosicao(Long usuarioId, RastreamentoRequest request) {

    // ---------------------------------------------------------
    // DESCOBRIR MOTORISTA AUTENTICADO
    // ---------------------------------------------------------

    Motorista motorista =
        motoristaRepository
            .findByUsuarioId(usuarioId)
            .orElseThrow(() -> new IllegalArgumentException("Motorista não encontrado."));

    // ---------------------------------------------------------
    // BUSCAR SERVIÇO ATIVO DO MOTORISTA
    // ---------------------------------------------------------

    Servicos servico =
        servicosRepository
            .findFirstByMotoristaIdAndStatusInOrderByAtualizadoEmDesc(
                motorista.getId(), List.of("ACEITO", "EM_VIAGEM"))
            .orElseThrow(
                () ->
                    new IllegalStateException(
                        "Nenhuma viagem ativa encontrada para este motorista."));

    // Bloqueio compartilhado com os marcos impede GPS de reabrir uma viagem concluida.
    if (request.getServicoId() != null) {
      servico = servicosRepository.bloquearPorId(request.getServicoId()).orElseThrow(() -> new IllegalArgumentException("Viagem não encontrada."));
    } else {
      servico = servicosRepository.bloquearPorId(servico.getId()).orElseThrow();
    }
    if (!java.util.Objects.equals(servico.getMotoristaId(), motorista.getId())
        || !List.of("ACEITO", "EM_VIAGEM").contains(servico.getStatus())) {
      throw new IllegalStateException("A viagem não está ativa para este motorista.");
    }
    if (!Double.isFinite(request.getLatitude()) || !Double.isFinite(request.getLongitude())
        || (request.getVelocidade() != null && !Double.isFinite(request.getVelocidade()))) {
      throw new IllegalArgumentException("Coordenadas ou velocidade inválidas.");
    }

    // ---------------------------------------------------------
    // DESCOBRIR CONTRATAÇÃO
    // ---------------------------------------------------------

    Long contratacaoId = servico.getContratacaoId();

    // ---------------------------------------------------------
    // PROCURAR RASTREAMENTO EXISTENTE
    // ---------------------------------------------------------

    Rastreamento rastreamento =
        rastreamentoRepository.findByContratacaoId(contratacaoId).orElseGet(Rastreamento::new);

    // ---------------------------------------------------------
    // PRIMEIRA POSIÇÃO
    // ---------------------------------------------------------

    if (rastreamento.getId() == null) {

      rastreamento.setContratacaoId(contratacaoId);

      rastreamento.setMotoristaId(motorista.getId());
    }

    // ---------------------------------------------------------
    // ATUALIZAR LOCALIZAÇÃO
    // ---------------------------------------------------------

    rastreamento.setLatitude(request.getLatitude());

    rastreamento.setLongitude(request.getLongitude());

    rastreamento.setVelocidade(request.getVelocidade());

    rastreamento.setStatus("EM_VIAGEM");

    rastreamento.setAtualizadoEm(LocalDateTime.now());

    // ---------------------------------------------------------
    // ACEITO -> EM_VIAGEM
    // ---------------------------------------------------------

    if ("ACEITO".equals(servico.getStatus())) {

      servico.setStatus("EM_VIAGEM");

      servico.setAtualizadoEm(LocalDateTime.now());

      servicosRepository.save(servico);
    }

    var contratacaoAtiva =
        contratacaoRepository
            .findById(contratacaoId)
            .orElseThrow(() -> new IllegalStateException("Contratação da viagem não encontrada"));
    if (!"EM_VIAGEM".equals(contratacaoAtiva.getStatus())) {
      contratacaoAtiva.setStatus("EM_VIAGEM");
      contratacaoAtiva.setAtualizadoEm(LocalDateTime.now());
      contratacaoRepository.save(contratacaoAtiva);
    }

    // ---------------------------------------------------------
    // SALVAR RASTREAMENTO
    // ---------------------------------------------------------

    Rastreamento rastreamentoSalvo = rastreamentoRepository.save(rastreamento);

    // ---------------------------------------------------------
    // RESPONSE
    // ---------------------------------------------------------

    var resposta=new RastreamentoInternoResponse(rastreamentoSalvo);
    resposta.setRota(rotas.avaliar("CARGA",servico.getId(),new RotasPlanejadasService.Gps(request.getLatitude(),request.getLongitude(),request.getVelocidade(),request.getPrecisaoMetros()==null?10000:request.getPrecisaoMetros())));
    return resposta;
  }

  // =========================================================
  // INTERNO
  // CENTRAL / OPERACIONAL / ADM
  // =========================================================

  public RastreamentoInternoResponse buscarInterno(Long motoristaId) {

    Rastreamento rastreamento =
        rastreamentoRepository
            .findFirstByMotoristaIdOrderByAtualizadoEmDescIdDesc(motoristaId)
            .orElseThrow(
                () -> new IllegalArgumentException("Rastreamento do motorista não encontrado."));

    return new RastreamentoInternoResponse(rastreamento);
  }

  // =========================================================
  // CLIENTE - BUSCAR VIAGEM ATUAL AUTOMATICAMENTE
  // =========================================================

  public RastreamentoClienteResponse buscarClienteAtual(Long usuarioId) {

    // ---------------------------------------------------------
    // DESCOBRIR CLIENTE AUTENTICADO
    // ---------------------------------------------------------

    Cliente cliente =
        clienteRepository
            .findByUsuarioId(usuarioId)
            .orElseThrow(() -> new IllegalArgumentException("Cliente não encontrado."));

    // ---------------------------------------------------------
    // BUSCAR CONTRATAÇÃO ATIVA DO CLIENTE
    // ---------------------------------------------------------

    Contratacao contratacao =
        contratacaoRepository
            .findFirstByClienteIdAndStatusInOrderByAtualizadoEmDesc(
                cliente.getId(), List.of("MOTORISTA_DESIGNADO", "EM_VIAGEM"))
            .orElseThrow(
                () ->
                    new IllegalStateException(
                        "Nenhuma viagem ativa encontrada para este cliente."));

    // ---------------------------------------------------------
    // BUSCAR RASTREAMENTO DA CONTRATAÇÃO
    // ---------------------------------------------------------

    Rastreamento rastreamento =
        rastreamentoRepository
            .findByContratacaoId(contratacao.getId())
            .orElseThrow(
                () -> new IllegalArgumentException("Rastreamento da contratação não encontrado."));

    // ---------------------------------------------------------
    // CONVERTER GPS EM LOCALIZAÇÃO ESCRITA
    // ---------------------------------------------------------

    String localizacao =
        localizacaoService.obterLocalizacaoAproximada(
            rastreamento.getLatitude(), rastreamento.getLongitude());

    // ---------------------------------------------------------
    // RESPONSE DO CLIENTE
    // ---------------------------------------------------------

    return new RastreamentoClienteResponse(rastreamento, localizacao);
  }

  // =========================================================
  // CLIENTE - BUSCAR CONTRATAÇÃO ESPECÍFICA
  // =========================================================

  public RastreamentoClienteResponse buscarCliente(Long usuarioId, Long contratacaoId) {

    // ---------------------------------------------------------
    // DESCOBRIR CLIENTE AUTENTICADO
    // ---------------------------------------------------------

    Cliente cliente =
        clienteRepository
            .findByUsuarioId(usuarioId)
            .orElseThrow(() -> new IllegalArgumentException("Cliente não encontrado."));

    // ---------------------------------------------------------
    // BUSCAR CONTRATAÇÃO
    // ---------------------------------------------------------

    Contratacao contratacao =
        contratacaoRepository
            .findById(contratacaoId)
            .orElseThrow(() -> new IllegalArgumentException("Contratação não encontrada."));

    // ---------------------------------------------------------
    // SEGURANÇA
    // GARANTIR QUE A CONTRATAÇÃO PERTENCE AO CLIENTE
    // ---------------------------------------------------------

    if (!contratacao.getClienteId().equals(cliente.getId())) {

      throw new IllegalStateException(
          "Você não possui autorização para visualizar esta contratação.");
    }

    // ---------------------------------------------------------
    // BUSCAR RASTREAMENTO
    // ---------------------------------------------------------

    Rastreamento rastreamento =
        rastreamentoRepository
            .findByContratacaoId(contratacaoId)
            .orElseThrow(
                () -> new IllegalArgumentException("Rastreamento da contratação não encontrado."));

    // ---------------------------------------------------------
    // CONVERTER GPS EM LOCALIZAÇÃO ESCRITA
    // ---------------------------------------------------------

    String localizacao =
        localizacaoService.obterLocalizacaoAproximada(
            rastreamento.getLatitude(), rastreamento.getLongitude());

    // ---------------------------------------------------------
    // RESPONSE RESUMIDO
    // ---------------------------------------------------------

    return new RastreamentoClienteResponse(rastreamento, localizacao);
  }
}
