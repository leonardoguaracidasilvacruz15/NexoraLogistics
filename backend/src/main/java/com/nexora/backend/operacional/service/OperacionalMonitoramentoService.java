package com.nexora.backend.operacional.service;

import com.nexora.backend.motorista.cadastro.CadastroMotoristaRepository;
import com.nexora.backend.motorista.cadastro.Motorista;
import com.nexora.backend.autenticacao.model.UsuarioAuth;
import com.nexora.backend.motorista.servicos.Servicos;
import com.nexora.backend.motorista.servicos.ServicosRepository;
import com.nexora.backend.operacional.dto.OperacionalMonitoramentoResponse;
import com.nexora.backend.rastreamento.Rastreamento;
import com.nexora.backend.rastreamento.RastreamentoRepository;
import com.nexora.backend.autenticacao.repository.UsuarioAuthRepository;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OperacionalMonitoramentoService {

  private static final int MINUTOS_LOCALIZACAO_RECENTE = 5;

  private final com.nexora.backend.rastreamento.RotasPlanejadasService rotas;
  private final ServicosRepository servicosRepository;
  private final RastreamentoRepository rastreamentoRepository;
  private final CadastroMotoristaRepository motoristaRepository;
  private final UsuarioAuthRepository usuarioAuthRepository;

  // =========================================================
  // CONSTRUTOR
  // =========================================================

  public OperacionalMonitoramentoService(
      ServicosRepository servicosRepository,
      RastreamentoRepository rastreamentoRepository,
      CadastroMotoristaRepository motoristaRepository,
      UsuarioAuthRepository usuarioAuthRepository,com.nexora.backend.rastreamento.RotasPlanejadasService rotas) {
    this.rotas=rotas;

    this.servicosRepository = servicosRepository;
    this.rastreamentoRepository = rastreamentoRepository;
    this.motoristaRepository = motoristaRepository;
    this.usuarioAuthRepository = usuarioAuthRepository;
  }

  // =========================================================
  // LISTAR MOTORISTAS COM SERVIÇOS ATIVOS
  // =========================================================

  @Transactional(readOnly = true)
  public List<OperacionalMonitoramentoResponse> listarAtivos() {

    return servicosRepository.findAll(Sort.by(Sort.Direction.DESC, "atualizadoEm")).stream()
        .filter(this::servicoEstaAtivo)
        .map(this::montarResponse)
        .toList();
  }

  // =========================================================
  // BUSCAR MONITORAMENTO POR SERVIÇO
  // =========================================================

  @Transactional(readOnly = true)
  public OperacionalMonitoramentoResponse buscarPorServico(Long servicoId) {

    Servicos servico =
        servicosRepository
            .findById(servicoId)
            .orElseThrow(() -> new IllegalArgumentException("Serviço não encontrado."));

    if (!servicoEstaAtivo(servico)) {
      throw new IllegalStateException("Este serviço não possui motorista em atendimento ativo.");
    }

    return montarResponse(servico);
  }

  // =========================================================
  // IDENTIFICAR SERVIÇO ATIVO
  // =========================================================

  private boolean servicoEstaAtivo(Servicos servico) {

    if (servico.getMotoristaId() == null) {
      return false;
    }

    return "ACEITO".equals(servico.getStatus()) || "EM_VIAGEM".equals(servico.getStatus());
  }

  // =========================================================
  // MONTAR RESPONSE
  // =========================================================

  private OperacionalMonitoramentoResponse montarResponse(Servicos servico) {

    // BUSCAR MOTORISTA

    Motorista motorista =
        motoristaRepository
            .findById(servico.getMotoristaId())
            .orElseThrow(() -> new IllegalStateException("Motorista do serviço não encontrado."));

    // BUSCAR USUÁRIO DO MOTORISTA

    UsuarioAuth usuario =
        usuarioAuthRepository
            .findById(motorista.getUsuarioId())
            .orElseThrow(() -> new IllegalStateException("Usuário do motorista não encontrado."));

    // CONSULTAR RASTREAMENTO PELA CONTRATAÇÃO

    Rastreamento rastreamento =
        rastreamentoRepository.findByContratacaoId(servico.getContratacaoId()).orElse(null);

    // CONFERIR SE A POSIÇÃO PERTENCE AO MOTORISTA

    if (rastreamento != null && !motorista.getId().equals(rastreamento.getMotoristaId())) {

      rastreamento = null;
    }

    // VERIFICAR ATUALIZAÇÃO RECENTE

    boolean localizacaoRecente = false;

    if (rastreamento != null && rastreamento.getAtualizadoEm() != null) {

      LocalDateTime limite = LocalDateTime.now().minusMinutes(MINUTOS_LOCALIZACAO_RECENTE);

      LocalDateTime atualizacao = rastreamento.getAtualizadoEm();

      localizacaoRecente =
          !atualizacao.isBefore(limite) && !atualizacao.isAfter(LocalDateTime.now());
    }

    var resposta=new OperacionalMonitoramentoResponse(
        servico, usuario.getNome(), motorista.getTelefone(), rastreamento, localizacaoRecente);
    resposta.setRota(rotas.consultarInterno("CARGA",servico.getId()));return resposta;
  }
}
