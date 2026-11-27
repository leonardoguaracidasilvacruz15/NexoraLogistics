package com.nexora.backend.operacional.service;

import com.nexora.backend.motorista.cadastro.CadastroMotoristaRepository;
import com.nexora.backend.motorista.cadastro.Motorista;
import com.nexora.backend.autenticacao.model.UsuarioAuth;
import com.nexora.backend.motorista.servicos.Servicos;
import com.nexora.backend.motorista.servicos.ServicosRepository;
import com.nexora.backend.operacional.dto.OperacionalMotoristaResponse;
import com.nexora.backend.autenticacao.repository.UsuarioAuthRepository;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OperacionalMotoristasService {

  private static final List<String> STATUS_ATIVOS = List.of("ACEITO", "EM_VIAGEM");

  private final CadastroMotoristaRepository motoristaRepository;
  private final UsuarioAuthRepository usuarioAuthRepository;
  private final ServicosRepository servicosRepository;

  // =========================================================
  // CONSTRUTOR
  // =========================================================

  public OperacionalMotoristasService(
      CadastroMotoristaRepository motoristaRepository,
      UsuarioAuthRepository usuarioAuthRepository,
      ServicosRepository servicosRepository) {
    this.motoristaRepository = motoristaRepository;
    this.usuarioAuthRepository = usuarioAuthRepository;
    this.servicosRepository = servicosRepository;
  }

  // =========================================================
  // LISTAR TODOS OS MOTORISTAS
  // =========================================================

  @Transactional(readOnly = true)
  public List<OperacionalMotoristaResponse> listarTodos() {

    List<Motorista> motoristas =
        motoristaRepository.findAll(Sort.by(Sort.Direction.DESC, "criadoEm"));

    // BUSCAR USUÁRIOS VINCULADOS

    List<Long> usuarioIds =
        motoristas.stream()
            .map(motorista -> motorista.getUsuarioId())
            .filter(Objects::nonNull)
            .distinct()
            .toList();

    Map<Long, UsuarioAuth> usuarios =
        usuarioAuthRepository.findAllById(usuarioIds).stream()
            .collect(Collectors.toMap(usuario -> usuario.getId(), Function.identity()));

    // BUSCAR SERVIÇOS UMA ÚNICA VEZ

    Map<Long, List<Servicos>> servicosPorMotorista =
        servicosRepository.findAll().stream()
            .filter(servico -> servico.getMotoristaId() != null)
            .collect(Collectors.groupingBy(servico -> servico.getMotoristaId()));

    // MONTAR RESPOSTAS

    return motoristas.stream()
        .filter(
            motorista -> {
              UsuarioAuth usuario = usuarios.get(motorista.getUsuarioId());

              return usuario != null && "MOTORISTA".equalsIgnoreCase(usuario.getTipoUsuario());
            })
        .map(
            motorista ->
                montarResponse(
                    motorista,
                    usuarios.get(motorista.getUsuarioId()),
                    servicosPorMotorista.getOrDefault(motorista.getId(), List.of())))
        .toList();
  }

  // =========================================================
  // MOTORISTAS EM ATENDIMENTO
  // =========================================================

  @Transactional(readOnly = true)
  public List<OperacionalMotoristaResponse> listarEmAtendimento() {

    return listarTodos().stream()
        .filter(response -> "EM_ATENDIMENTO".equals(response.getSituacaoAtendimento()))
        .toList();
  }

  // =========================================================
  // MOTORISTAS SEM ATENDIMENTO
  // =========================================================

  @Transactional(readOnly = true)
  public List<OperacionalMotoristaResponse> listarSemAtendimento() {

    return listarTodos().stream()
        .filter(response -> "SEM_ATENDIMENTO".equals(response.getSituacaoAtendimento()))
        .toList();
  }

  // =========================================================
  // BUSCAR MOTORISTA POR ID
  // =========================================================

  @Transactional(readOnly = true)
  public OperacionalMotoristaResponse buscarPorId(Long motoristaId) {

    return listarTodos().stream()
        .filter(motorista -> motorista.getMotoristaId().equals(motoristaId))
        .findFirst()
        .orElseThrow(() -> new IllegalArgumentException("Motorista não encontrado."));
  }

  // =========================================================
  // HISTÓRICO DE SERVIÇOS
  // =========================================================

  @Transactional(readOnly = true)
  public List<OperacionalMotoristaResponse.HistoricoServico> listarHistorico(Long motoristaId) {

    // VALIDAR EXISTÊNCIA E PERFIL

    buscarPorId(motoristaId);

    return servicosRepository.findByMotoristaIdOrderByAceitoEmDesc(motoristaId).stream()
        .map(
            servico ->
                new OperacionalMotoristaResponse.HistoricoServico(
                    servico.getId(),
                    servico.getContratacaoId(),
                    servico.getStatus(),
                    servico.getLiberadoEm(),
                    servico.getAceitoEm(),
                    servico.getAtualizadoEm()))
        .toList();
  }

  // =========================================================
  // MONTAR RESPONSE
  // =========================================================

  private OperacionalMotoristaResponse montarResponse(
      Motorista motorista, UsuarioAuth usuario, List<Servicos> servicos) {

    Servicos servicoAtivo =
        servicos.stream()
            .filter(servico -> STATUS_ATIVOS.contains(servico.getStatus()))
            .max(
                java.util.Comparator.comparing(
                    servico -> servico.getAtualizadoEm(),
                    java.util.Comparator.nullsFirst(java.util.Comparator.naturalOrder())))
            .orElse(null);

    String situacaoAtendimento = servicoAtivo == null ? "SEM_ATENDIMENTO" : "EM_ATENDIMENTO";

    return new OperacionalMotoristaResponse(
        motorista.getId(),
        motorista.getUsuarioId(),
        usuario.getNome(),
        usuario.getEmail(),
        motorista.getTelefone(),
        motorista.getCategoriaCnh(),
        motorista.getValidadeCnh(),
        motorista.getCidade(),
        motorista.getUf(),
        motorista.getStatus(),
        usuario.getAtivo(),
        usuario.getBloqueado(),
        situacaoAtendimento,
        servicoAtivo != null ? servicoAtivo.getId() : null,
        servicoAtivo != null ? servicoAtivo.getContratacaoId() : null,
        servicoAtivo != null ? servicoAtivo.getStatus() : null,
        servicos.size(),motorista.getHabilitadoReboque());
  }
}
