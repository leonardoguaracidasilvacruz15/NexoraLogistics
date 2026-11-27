package com.nexora.backend.financeiro.service;

import com.nexora.backend.motorista.cadastro.CadastroMotoristaRepository;
import com.nexora.backend.motorista.cadastro.Motorista;
import com.nexora.backend.financeiro.dto.FinanceiroMotoristaResponse;
import com.nexora.backend.autenticacao.model.UsuarioAuth;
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
public class FinanceiroMotoristasService {

  private final CadastroMotoristaRepository motoristaRepository;
  private final UsuarioAuthRepository usuarioAuthRepository;
  private final com.nexora.backend.motorista.servicos.ServicosRepository servicosRepository;
  private final com.nexora.backend.contratacao.ContratacaoRepository contratacaoRepository;
  private final com.nexora.backend.pedidos.PedidoRepository pedidoRepository;
  private final com.nexora.backend.operacional.ReboqueRepository reboqueRepository;

  // =========================================================
  // CONSTRUTOR
  // =========================================================

  public FinanceiroMotoristasService(
      CadastroMotoristaRepository motoristaRepository,
      UsuarioAuthRepository usuarioAuthRepository,
      com.nexora.backend.motorista.servicos.ServicosRepository servicosRepository,
      com.nexora.backend.contratacao.ContratacaoRepository contratacaoRepository,
      com.nexora.backend.pedidos.PedidoRepository pedidoRepository,
      com.nexora.backend.operacional.ReboqueRepository reboqueRepository) {
    this.motoristaRepository = motoristaRepository;
    this.usuarioAuthRepository = usuarioAuthRepository;
    this.servicosRepository = servicosRepository;
    this.contratacaoRepository = contratacaoRepository;
    this.pedidoRepository = pedidoRepository;
    this.reboqueRepository = reboqueRepository;
  }

  // =========================================================
  // LISTAR MOTORISTAS REAIS
  // =========================================================

  @Transactional(readOnly = true)
  public List<FinanceiroMotoristaResponse> listarMotoristas() {

    // -----------------------------------------------------
    // BUSCAR MOTORISTAS
    // -----------------------------------------------------

    List<Motorista> motoristas =
        motoristaRepository.findAll(Sort.by(Sort.Direction.DESC, "criadoEm"));

    // -----------------------------------------------------
    // COLETAR IDs DOS USUÁRIOS
    // -----------------------------------------------------

    List<Long> usuarioIds =
        motoristas.stream()
            .map(motorista -> motorista.getUsuarioId())
            .filter(Objects::nonNull)
            .distinct()
            .toList();

    // -----------------------------------------------------
    // BUSCAR USUÁRIOS VINCULADOS
    // -----------------------------------------------------

    Map<Long, UsuarioAuth> usuarios =
        usuarioAuthRepository.findAllById(usuarioIds).stream()
            .collect(Collectors.toMap(usuario -> usuario.getId(), Function.identity()));

    // -----------------------------------------------------
    // COMBINAR DADOS
    // -----------------------------------------------------

    return motoristas.stream()

        // CONFIRMAR PERFIL MOTORISTA

        .filter(
            motorista -> {
              UsuarioAuth usuario = usuarios.get(motorista.getUsuarioId());

              return usuario != null && "MOTORISTA".equalsIgnoreCase(usuario.getTipoUsuario());
            })

        // TRANSFORMAR EM RESPONSE

        .map(
            motorista -> {
              UsuarioAuth usuario = usuarios.get(motorista.getUsuarioId());

              return new FinanceiroMotoristaResponse(
                  motorista.getId(),
                  motorista.getUsuarioId(),
                  usuario.getNome(),
                  usuario.getEmail(),
                  motorista.getCpf(),
                  motorista.getTelefone(),
                  motorista.getCnh(),
                  motorista.getCategoriaCnh(),
                  motorista.getValidadeCnh(),
                  motorista.getCidade(),
                  motorista.getUf(),
                  motorista.getStatus(),
                  usuario.getAtivo(),
                  usuario.getBloqueado());
            })
        .toList();
  }

  @Transactional(readOnly = true)
  public com.nexora.backend.financeiro.dto.FinanceiroMotoristaDetalheResponse buscarMotorista(
      Long id) {
    var motorista =
        motoristaRepository
            .findById(id)
            .orElseThrow(
                () ->
                    new org.springframework.web.server.ResponseStatusException(
                        org.springframework.http.HttpStatus.NOT_FOUND, "Motorista não encontrado"));
    var usuario =
        usuarioAuthRepository
            .findById(motorista.getUsuarioId())
            .filter(u -> "MOTORISTA".equalsIgnoreCase(u.getTipoUsuario()))
            .orElseThrow(
                () ->
                    new org.springframework.web.server.ResponseStatusException(
                        org.springframework.http.HttpStatus.NOT_FOUND, "Motorista não encontrado"));
    var servicos = servicosRepository.findByMotoristaIdOrderByAceitoEmDesc(id);
    var detalhes =
        servicos.stream()
            .map(
                servico -> {
                  var contratacao =
                      contratacaoRepository
                          .findById(servico.getContratacaoId())
                          .orElseThrow(
                              () ->
                                  new org.springframework.web.server.ResponseStatusException(
                                      org.springframework.http.HttpStatus.CONFLICT,
                                      "Contratação do serviço não encontrada"));
                  var valor =
                      pedidoRepository
                          .findByContratacaoId(contratacao.getId())
                          .map(pedido -> pedido.getValor())
                          .orElse(null);
                  return new com.nexora.backend.financeiro.dto.FinanceiroMotoristaDetalheResponse
                      .Servico(
                      servico.getId(),
                      contratacao.getId(),
                      contratacao.getOrigemCidade(),
                      contratacao.getOrigemUf(),
                      contratacao.getDestinoCidade(),
                      contratacao.getDestinoUf(),
                      contratacao.getTipoCarga(),
                      contratacao.getDataDesejada(),
                      valor,
                      servico.getStatus(),
                      servico.getAceitoEm());
                })
            .toList();
    var ativo =
        servicos.stream()
            .filter(v -> java.util.Set.of("ACEITO", "EM_VIAGEM").contains(v.getStatus()))
            .findFirst()
            .orElse(null);
    String veiculo =
        ativo == null
            ? null
            : reboqueRepository
                .findByServicoId(ativo.getId())
                .map(r -> r.getModelo() + " — " + r.getPlaca())
                .orElse(null);
    return new com.nexora.backend.financeiro.dto.FinanceiroMotoristaDetalheResponse(
        motorista.getId(),
        usuario.getNome(),
        motorista.getCpf(),
        motorista.getCidade(),
        motorista.getUf(),
        usuario.getEmail(),
        motorista.getTelefone(),
        motorista.getCategoriaCnh(),
        motorista.getValidadeCnh(),
        veiculo,
        motorista.getCriadoEm(),
        usuario.getAtivo(),
        ativo == null ? motorista.getStatus() : ativo.getStatus(),
        detalhes);
  }
}
