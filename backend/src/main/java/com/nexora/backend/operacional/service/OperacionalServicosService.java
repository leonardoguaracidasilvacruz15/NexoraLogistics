package com.nexora.backend.operacional.service;

import com.nexora.backend.motorista.cadastro.CadastroMotoristaRepository;
import com.nexora.backend.motorista.cadastro.Motorista;
import com.nexora.backend.contratacao.Contratacao;
import com.nexora.backend.contratacao.ContratacaoRepository;
import com.nexora.backend.autenticacao.model.UsuarioAuth;
import com.nexora.backend.motorista.servicos.Servicos;
import com.nexora.backend.motorista.servicos.ServicosRepository;
import com.nexora.backend.operacional.dto.OperacionalServicoResponse;
import com.nexora.backend.pedidos.Pedido;
import com.nexora.backend.pedidos.PedidoRepository;
import com.nexora.backend.autenticacao.repository.UsuarioAuthRepository;
import java.util.List;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OperacionalServicosService {

  private final ServicosRepository servicosRepository;
  private final ContratacaoRepository contratacaoRepository;
  private final PedidoRepository pedidoRepository;
  private final CadastroMotoristaRepository motoristaRepository;
  private final UsuarioAuthRepository usuarioAuthRepository;

  // =========================================================
  // CONSTRUTOR
  // =========================================================

  public OperacionalServicosService(
      ServicosRepository servicosRepository,
      ContratacaoRepository contratacaoRepository,
      PedidoRepository pedidoRepository,
      CadastroMotoristaRepository motoristaRepository,
      UsuarioAuthRepository usuarioAuthRepository) {
    this.servicosRepository = servicosRepository;
    this.contratacaoRepository = contratacaoRepository;
    this.pedidoRepository = pedidoRepository;
    this.motoristaRepository = motoristaRepository;
    this.usuarioAuthRepository = usuarioAuthRepository;
  }

  // =========================================================
  // LISTAR TODOS OS SERVIÇOS
  // =========================================================

  @Transactional(readOnly = true)
  public List<OperacionalServicoResponse> listarTodos() {

    return servicosRepository.findAll(Sort.by(Sort.Direction.DESC, "atualizadoEm")).stream()
        .map(this::montarResponse)
        .toList();
  }

  // =========================================================
  // LISTAR SERVIÇOS DISPONÍVEIS
  // =========================================================

  @Transactional(readOnly = true)
  public List<OperacionalServicoResponse> listarDisponiveis() {

    return servicosRepository.findByStatusOrderByLiberadoEmDesc("LIBERADO").stream()
        .map(this::montarResponse)
        .toList();
  }

  // =========================================================
  // LISTAR ATENDIMENTOS EM ANDAMENTO
  // =========================================================

  @Transactional(readOnly = true)
  public List<OperacionalServicoResponse> listarAtendimentos() {

    return servicosRepository.findAll(Sort.by(Sort.Direction.DESC, "atualizadoEm")).stream()
        .filter(
            servico ->
                "ACEITO".equals(servico.getStatus()) || "EM_VIAGEM".equals(servico.getStatus()))
        .map(this::montarResponse)
        .toList();
  }

  // =========================================================
  // BUSCAR SERVIÇO POR ID
  // =========================================================

  @Transactional(readOnly = true)
  public OperacionalServicoResponse buscarPorId(Long servicoId) {

    Servicos servico =
        servicosRepository
            .findById(servicoId)
            .orElseThrow(() -> new IllegalArgumentException("Serviço não encontrado."));

    return montarResponse(servico);
  }

  // =========================================================
  // MONTAR RESPONSE COM DADOS REAIS
  // =========================================================

  private OperacionalServicoResponse montarResponse(Servicos servico) {

    // CONTRATAÇÃO

    Contratacao contratacao =
        contratacaoRepository
            .findById(servico.getContratacaoId())
            .orElseThrow(
                () ->
                    new IllegalStateException(
                        "Contratação não encontrada para o serviço " + servico.getId()));

    // PEDIDO (PODE NÃO EXISTIR)

    Pedido pedido = pedidoRepository.findByContratacaoId(contratacao.getId()).orElse(null);

    Long pedidoId = pedido != null ? pedido.getId() : null;

    String pedidoNumero = pedido != null ? pedido.getNumero() : null;

    // MOTORISTA (PODE NÃO ESTAR DESIGNADO)

    String motoristaNome = null;
    String motoristaTelefone = null;
    String motoristaCategoriaCnh = null;

    if (servico.getMotoristaId() != null) {

      Motorista motorista =
          motoristaRepository
              .findById(servico.getMotoristaId())
              .orElseThrow(
                  () ->
                      new IllegalStateException("Motorista vinculado ao serviço não encontrado."));

      motoristaTelefone = motorista.getTelefone();
      motoristaCategoriaCnh = motorista.getCategoriaCnh();

      if (motorista.getUsuarioId() != null) {

        UsuarioAuth usuarioMotorista =
            usuarioAuthRepository
                .findById(motorista.getUsuarioId())
                .orElseThrow(
                    () -> new IllegalStateException("Usuário do motorista não encontrado."));

        motoristaNome = usuarioMotorista.getNome();
      }
    }

    return new OperacionalServicoResponse(
        servico,
        contratacao,
        pedidoId,
        pedidoNumero,
        motoristaNome,
        motoristaTelefone,
        motoristaCategoriaCnh);
  }
}
