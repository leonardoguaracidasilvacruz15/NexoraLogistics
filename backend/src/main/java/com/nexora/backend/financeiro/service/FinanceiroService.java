package com.nexora.backend.financeiro.service;

import com.nexora.backend.contratacao.Contratacao;
import com.nexora.backend.contratacao.ContratacaoRepository;
import com.nexora.backend.financeiro.dto.FinanceiroContratacaoResponse;
import com.nexora.backend.financeiro.dto.FinanceiroRequest;
import com.nexora.backend.financeiro.dto.FinanceiroResponse;
import com.nexora.backend.fluxoservico.EtapaServicoService;
import com.nexora.backend.motorista.servicos.Servicos;
import com.nexora.backend.motorista.servicos.ServicosRepository;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class FinanceiroService {

  private final com.nexora.backend.notificacoes.NotificacoesService notificacoes;
  private final ContratacaoRepository contratacaoRepository;
  private final EtapaServicoService etapaServicoService;
  private final ServicosRepository servicosRepository;
  private final com.nexora.backend.financeiro.lancamentos.LancamentoFinanceiroService lancamentos;

  // =========================================================
  // CONSTRUTOR / INJEÇÃO DE DEPENDÊNCIAS
  // =========================================================

  public FinanceiroService(
      ContratacaoRepository contratacaoRepository,
      EtapaServicoService etapaServicoService,
      ServicosRepository servicosRepository,
      com.nexora.backend.financeiro.lancamentos.LancamentoFinanceiroService lancamentos,com.nexora.backend.notificacoes.NotificacoesService notificacoes) {

    this.contratacaoRepository = contratacaoRepository;
    this.etapaServicoService = etapaServicoService;
    this.servicosRepository = servicosRepository;
    this.lancamentos = lancamentos;this.notificacoes=notificacoes;
  }

  // =========================================================
  // LISTAR CONTRATAÇÕES
  // =========================================================

  @Transactional(readOnly = true)
  public List<FinanceiroContratacaoResponse> listarContratacoes() {

    return contratacaoRepository.findAllByOrderByCriadoEmDesc().stream()
        .map(FinanceiroContratacaoResponse::new)
        .toList();
  }

  // =========================================================
  // ANALISAR CONTRATAÇÃO
  // =========================================================

  @Transactional
  public FinanceiroResponse aprovarELiberar(FinanceiroRequest request) {
    if(!"APROVAR".equalsIgnoreCase(request.getDecisao()))throw new IllegalArgumentException("Use esta ação para aprovar a contratação.");
    if(request.getValor()==null||request.getValor().signum()<=0)throw new IllegalArgumentException("Informe o valor do serviço.");
    var c=buscarContratacaoBloqueada(request.getContratacaoId());
    if("AGUARDANDO_PAGAMENTO".equals(c.getStatus())&&c.getValor()!=null&&c.getValor().compareTo(request.getValor())==0)
      return new FinanceiroResponse(c.getId(),c.getStatus(),"Pagamento já liberado para o Cliente.",c.getAtualizadoEm());
    analisar(request);
    return liberarPagamento(request.getContratacaoId());
  }

  @Transactional
  public FinanceiroResponse analisar(FinanceiroRequest request) {

    // ---------------------------------------------------------
    // BUSCAR CONTRATAÇÃO
    // ---------------------------------------------------------

    Contratacao contratacao =
        contratacaoRepository
            .buscarParaAtualizacao(request.getContratacaoId())
            .orElseThrow(() -> new IllegalArgumentException("Contratação não encontrada."));

    // ---------------------------------------------------------
    // VERIFICAR STATUS ATUAL
    // ---------------------------------------------------------

    if (!"SOLICITADO".equals(contratacao.getStatus())) {

      throw new IllegalStateException("Esta contratação não está aguardando análise financeira.");
    }

    // ---------------------------------------------------------
    // VERIFICAR ETAPA ANTERIOR
    // ---------------------------------------------------------

    etapaServicoService.buscarEtapaAtiva(contratacao.getId(), "SOLICITACAO");

    // ---------------------------------------------------------
    // TRATAR DECISÃO
    // ---------------------------------------------------------

    String decisao = request.getDecisao().trim().toUpperCase();

    LocalDateTime agora = LocalDateTime.now();

    // =========================================================
    // APROVAR
    // =========================================================

    if ("APROVAR".equals(decisao)) {
      java.math.BigDecimal valor = request.getValor();
      if (valor == null || valor.signum() <= 0 || valor.scale() > 2
          || valor.compareTo(new java.math.BigDecimal("999999999999.99")) > 0) {
        throw new IllegalArgumentException("Informe um valor positivo com até duas casas decimais.");
      }
      contratacao.setValor(valor.setScale(2));

      etapaServicoService.consumirEtapa(contratacao.getId(), "SOLICITACAO");

      contratacao.setStatus("APROVADO_FINANCEIRO");

      contratacao.setAtualizadoEm(agora);

      contratacaoRepository.save(contratacao);

      etapaServicoService.criarEtapa(contratacao.getId(), "APROVACAO_FINANCEIRA");

      return new FinanceiroResponse(
          contratacao.getId(),
          contratacao.getStatus(),
          "Contratação aprovada pelo financeiro.",
          agora);
    }

    // =========================================================
    // REJEITAR
    // =========================================================

    if ("REJEITAR".equals(decisao)) {

      etapaServicoService.consumirEtapa(contratacao.getId(), "SOLICITACAO");

      contratacao.setStatus("REJEITADO_FINANCEIRO");

      contratacao.setAtualizadoEm(agora);

      contratacaoRepository.save(contratacao);

      return new FinanceiroResponse(
          contratacao.getId(),
          contratacao.getStatus(),
          "Contratação rejeitada pelo financeiro.",
          agora);
    }

    // ---------------------------------------------------------
    // DECISÃO INVÁLIDA
    // ---------------------------------------------------------

    throw new IllegalArgumentException("Decisão inválida. Utilize APROVAR ou REJEITAR.");
  }

  @Transactional
  public FinanceiroResponse definirValor(Long id, java.math.BigDecimal valor) {
    Contratacao c = buscarContratacaoBloqueada(id);
    if (!"APROVADO_FINANCEIRO".equals(c.getStatus()) && !"AGUARDANDO_PAGAMENTO".equals(c.getStatus())) {
      throw new IllegalStateException("O valor só pode ser definido após aprovação e antes do pagamento.");
    }
    if (valor == null || valor.signum() <= 0 || valor.scale() > 2
        || valor.compareTo(new java.math.BigDecimal("999999999999.99")) > 0) {
      throw new IllegalArgumentException("Informe um valor positivo com até duas casas decimais.");
    }
    if (c.getValor() != null) {
      throw new IllegalStateException("O valor desta contratação já foi definido.");
    }
    c.setValor(valor.setScale(2));
    c.setAtualizadoEm(LocalDateTime.now());
    contratacaoRepository.save(c);
    return new FinanceiroResponse(c.getId(), c.getStatus(), "Valor registrado.", c.getAtualizadoEm());
  }

  // =========================================================
  // LIBERAR PAGAMENTO
  // =========================================================

  @Transactional
  public FinanceiroResponse liberarPagamento(Long contratacaoId) {

    // ---------------------------------------------------------
    // BUSCAR CONTRATAÇÃO
    // ---------------------------------------------------------

    Contratacao contratacao =
        contratacaoRepository
            .buscarParaAtualizacao(contratacaoId)
            .orElseThrow(() -> new IllegalArgumentException("Contratação não encontrada."));

    // ---------------------------------------------------------
    // VERIFICAR STATUS
    // ---------------------------------------------------------

    if (!"APROVADO_FINANCEIRO".equals(contratacao.getStatus())) {

      throw new IllegalStateException("A contratação ainda não está aprovada para pagamento.");
    }

    // ---------------------------------------------------------
    // VERIFICAR ETAPA ANTERIOR
    // ---------------------------------------------------------

    if (contratacao.getValor() == null || contratacao.getValor().signum() <= 0) {
      throw new IllegalStateException("Defina o valor do serviço antes de liberar o pagamento.");
    }
    etapaServicoService.buscarEtapaAtiva(contratacao.getId(), "APROVACAO_FINANCEIRA");

    // ---------------------------------------------------------
    // CONSUMIR ETAPA ANTERIOR
    // ---------------------------------------------------------

    etapaServicoService.consumirEtapa(contratacao.getId(), "APROVACAO_FINANCEIRA");

    // ---------------------------------------------------------
    // ATUALIZAR CONTRATAÇÃO
    // ---------------------------------------------------------

    LocalDateTime agora = LocalDateTime.now();

    contratacao.setStatus("AGUARDANDO_PAGAMENTO");
    notificacoes.cliente(contratacao.getClienteId(),"PAGAMENTO_LIBERADO:"+contratacaoId,"Pagamento disponível","O Financeiro aprovou o pedido #"+contratacaoId+". Você já pode confirmar o pagamento simulado.","/PerfilCliente/Pedido?pedido="+contratacaoId);


    contratacao.setAtualizadoEm(agora);

    contratacaoRepository.save(contratacao);

    // ---------------------------------------------------------
    // CRIAR PRÓXIMA ETAPA
    // ---------------------------------------------------------

    etapaServicoService.criarEtapa(contratacao.getId(), "PAGAMENTO_LIBERADO");

    // ---------------------------------------------------------
    // RESPONSE
    // ---------------------------------------------------------

    return new FinanceiroResponse(
        contratacao.getId(), contratacao.getStatus(), "Pagamento liberado para o cliente.", agora);
  }

  // =========================================================
  // CONFIRMAR PAGAMENTO
  // =========================================================

  @Transactional
  public FinanceiroResponse confirmarPagamento(Long contratacaoId) {
    return registrarPagamento(buscarContratacaoBloqueada(contratacaoId), false);
  }

  @Transactional
  public FinanceiroResponse confirmarPagamentoSimulado(Long contratacaoId, Long clienteId) {
    Contratacao contratacao = buscarContratacaoBloqueada(contratacaoId);
    if (!java.util.Objects.equals(contratacao.getClienteId(), clienteId)) {
      throw new org.springframework.web.server.ResponseStatusException(
          org.springframework.http.HttpStatus.NOT_FOUND, "Contratação não encontrada.");
    }
    // Repetir a confirmação não cria outra etapa nem altera a data do pagamento.
    if (Boolean.TRUE.equals(contratacao.getPagamentoSimulado())
        && contratacao.getPagamentoConfirmadoEm() != null) {
      return new FinanceiroResponse(contratacao.getId(), contratacao.getStatus(),
          "Pagamento simulado já confirmado.", contratacao.getAtualizadoEm());
    }
    return registrarPagamento(contratacao, true);
  }

  private Contratacao buscarContratacaoBloqueada(Long id) {
    return contratacaoRepository.buscarParaAtualizacao(id)
        .orElseThrow(() -> new org.springframework.web.server.ResponseStatusException(
            org.springframework.http.HttpStatus.NOT_FOUND, "Contratação não encontrada."));
  }

  private FinanceiroResponse registrarPagamento(Contratacao contratacao, boolean simulado) {
    if (!"AGUARDANDO_PAGAMENTO".equals(contratacao.getStatus())) {
      throw new IllegalStateException("Esta contratação não está aguardando pagamento.");
    }
    if (simulado && (contratacao.getValor() == null || contratacao.getValor().signum() <= 0)) {
      throw new IllegalStateException("O valor do serviço ainda não foi definido.");
    }
    etapaServicoService.buscarEtapaAtiva(contratacao.getId(), "PAGAMENTO_LIBERADO");
    etapaServicoService.consumirEtapa(contratacao.getId(), "PAGAMENTO_LIBERADO");
    LocalDateTime agora = LocalDateTime.now();
    contratacao.setStatus("PAGAMENTO_CONFIRMADO");
    contratacao.setPagamentoConfirmadoEm(agora);
    contratacao.setPagamentoSimulado(simulado);
    contratacao.setAtualizadoEm(agora);
    contratacaoRepository.save(contratacao);
    etapaServicoService.criarEtapa(contratacao.getId(), "PAGAMENTO_CONFIRMADO");
    lancamentos.registrarPagamento(contratacao);
    notificacoes.setor("FINANCEIRO","PAGAMENTO_CONFIRMADO:"+contratacao.getId(),"Pagamento confirmado"+(simulado?" · simulação":""),"O Cliente confirmou o pagamento do pedido #"+contratacao.getId()+". Confira o registro e prossiga com a Ordem de Serviço.","/PerfilSetorFin/LiberaServicos?contratacao="+contratacao.getId());
    notificacoes.cliente(contratacao.getClienteId(),"PAGAMENTO_CONFIRMADO:"+contratacao.getId(),"Pagamento registrado",simulado?"Sua simulação de pagamento foi registrada. Nenhum dinheiro foi cobrado.":"O Financeiro registrou a confirmação do pagamento.","/PerfilCliente/Pedido?pedido="+contratacao.getId());

    return new FinanceiroResponse(contratacao.getId(), contratacao.getStatus(),
        simulado ? "Pagamento simulado confirmado. Nenhum valor foi cobrado."
                 : "Pagamento confirmado pelo financeiro.", agora);
  }

  // =========================================================
  // LIBERAR ORDEM DE SERVIÇO PARA MOTORISTA
  // =========================================================

  @Transactional
  public FinanceiroResponse liberarOrdemServico(Long contratacaoId) {

    // ---------------------------------------------------------
    // BUSCAR CONTRATAÇÃO
    // ---------------------------------------------------------

    Contratacao contratacao =
        contratacaoRepository
            .buscarParaAtualizacao(contratacaoId)
            .orElseThrow(() -> new IllegalArgumentException("Contratação não encontrada."));

    // ---------------------------------------------------------
    // VERIFICAR STATUS
    // ---------------------------------------------------------

    if ("SOLICITACAO_RECEBIDA".equals(contratacao.getEstornoStatus())
        || "ESTORNO_CONFIRMADO".equals(contratacao.getEstornoStatus())) {
      throw new IllegalStateException("A Ordem de Serviço está bloqueada por um estorno pendente ou confirmado.");
    }
    if (!"PAGAMENTO_CONFIRMADO".equals(contratacao.getStatus())) {

      throw new IllegalStateException("O pagamento ainda não foi confirmado.");
    }

    // ---------------------------------------------------------
    // VERIFICAR ETAPA ANTERIOR
    // ---------------------------------------------------------

    etapaServicoService.buscarEtapaAtiva(contratacao.getId(), "PAGAMENTO_CONFIRMADO");

    // ---------------------------------------------------------
    // IMPEDIR DUPLICIDADE DE ORDEM DE SERVIÇO
    // ---------------------------------------------------------

    if (servicosRepository.existsByContratacaoId(contratacao.getId())) {

      throw new IllegalStateException("Já existe uma ordem de serviço para esta contratação.");
    }

    // ---------------------------------------------------------
    // DATA ATUAL
    // ---------------------------------------------------------

    LocalDateTime agora = LocalDateTime.now();

    // ---------------------------------------------------------
    // CRIAR ORDEM DE SERVIÇO
    // ---------------------------------------------------------

    Servicos servico = new Servicos();

    servico.setContratacaoId(contratacao.getId());

    // Ainda não existe motorista responsável
    servico.setMotoristaId(null);

    servico.setStatus("LIBERADO");

    servico.setLiberadoEm(agora);

    // Ainda não foi aceito
    servico.setAceitoEm(null);

    servico.setAtualizadoEm(agora);

    // ---------------------------------------------------------
    // SALVAR ORDEM DE SERVIÇO
    // ---------------------------------------------------------

    servicosRepository.save(servico);

    // ---------------------------------------------------------
    // CONSUMIR ETAPA DE PAGAMENTO CONFIRMADO
    // ---------------------------------------------------------

    etapaServicoService.consumirEtapa(contratacao.getId(), "PAGAMENTO_CONFIRMADO");

    // ---------------------------------------------------------
    // ATUALIZAR CONTRATAÇÃO
    // ---------------------------------------------------------

    contratacao.setStatus("ORDEM_SERVICO_LIBERADA");

    contratacao.setAtualizadoEm(agora);

    contratacaoRepository.save(contratacao);

    // ---------------------------------------------------------
    // CRIAR ETAPA DA ORDEM DE SERVIÇO
    // ---------------------------------------------------------

    etapaServicoService.criarEtapa(contratacao.getId(), "ORDEM_SERVICO_LIBERADA");

    // ---------------------------------------------------------
    // RESPONSE
    // ---------------------------------------------------------

    return new FinanceiroResponse(
        contratacao.getId(),
        contratacao.getStatus(),
        "Ordem de serviço liberada para os motoristas.",
        agora);
  }
}
