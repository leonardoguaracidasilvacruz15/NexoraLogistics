package com.nexora.backend.operacional.service;

import com.nexora.backend.motorista.servicos.Servicos;
import com.nexora.backend.motorista.servicos.ServicosRepository;
import com.nexora.backend.operacional.Reboque;
import com.nexora.backend.operacional.ReboqueRepository;
import com.nexora.backend.operacional.dto.OperacionalReboqueRequest;
import com.nexora.backend.operacional.dto.OperacionalReboqueResponse;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OperacionalReboquesService {

  private static final String DISPONIVEL = "DISPONIVEL";
  private static final String EM_OPERACAO = "EM_OPERACAO";
  private static final String MANUTENCAO = "MANUTENCAO";

  private final ReboqueRepository reboqueRepository;
  private final com.nexora.backend.administrativo.auditoria.AuditoriaRepository auditorias;
  private final com.nexora.backend.autenticacao.repository.UsuarioAuthRepository usuarios;
  private final com.nexora.backend.motorista.cadastro.CadastroMotoristaRepository motoristas;
  private final ServicosRepository servicosRepository;

  // =========================================================
  // CONSTRUTOR
  // =========================================================

  public OperacionalReboquesService(
      ReboqueRepository reboqueRepository,
      ServicosRepository servicosRepository,
      com.nexora.backend.administrativo.auditoria.AuditoriaRepository auditorias,
      com.nexora.backend.autenticacao.repository.UsuarioAuthRepository usuarios,
      com.nexora.backend.motorista.cadastro.CadastroMotoristaRepository motoristas) {
    this.reboqueRepository = reboqueRepository;
    this.servicosRepository = servicosRepository;
    this.auditorias = auditorias;
    this.usuarios = usuarios;
    this.motoristas = motoristas;
  }

  // =========================================================
  // LISTAR TODOS
  // =========================================================

  @Transactional(readOnly = true)
  public List<OperacionalReboqueResponse> listarTodos() {

    return reboqueRepository.findAll().stream().map(this::montar).toList();
  }

  // =========================================================
  // LISTAR POR STATUS
  // =========================================================

  @Transactional(readOnly = true)
  public List<OperacionalReboqueResponse> listarPorStatus(String status) {

    validarStatus(status);

    return reboqueRepository.findByStatusOrderByIdDesc(status).stream().map(this::montar).toList();
  }

  // =========================================================
  // CONSULTAR POR ID
  // =========================================================

  @Transactional(readOnly = true)
  public OperacionalReboqueResponse buscarPorId(Long id) {

    return montar(buscarEntidade(id));
  }

  // =========================================================
  // CADASTRAR REBOQUE
  // =========================================================

  @Transactional
  public OperacionalReboqueResponse cadastrar(OperacionalReboqueRequest request) {

    String placa = normalizarPlaca(request.placa());

    if (reboqueRepository.existsByPlacaIgnoreCase(placa)) {
      throw new IllegalStateException("Já existe um reboque cadastrado com esta placa.");
    }

    Reboque reboque = new Reboque();

    reboque.setPlaca(placa);
    reboque.setModelo(request.modelo().trim());
    reboque.setCapacidadeKg(request.capacidadeKg());
    reboque.setStatus(DISPONIVEL);
    reboque.setServicoId(null);

    LocalDateTime agora = LocalDateTime.now();

    reboque.setCriadoEm(agora);
    reboque.setAtualizadoEm(agora);

    return montar(reboqueRepository.save(reboque));
  }

  // =========================================================
  // EDITAR REBOQUE
  // =========================================================

  @Transactional
  public OperacionalReboqueResponse editar(Long id, OperacionalReboqueRequest request) {

    Reboque reboque = buscarEntidade(id);
    String placa = normalizarPlaca(request.placa());

    reboqueRepository
        .findByPlacaIgnoreCase(placa)
        .ifPresent(
            outro -> {
              if (!outro.getId().equals(id)) {
                throw new IllegalStateException("Esta placa já pertence a outro reboque.");
              }
            });

    if (EM_OPERACAO.equals(reboque.getStatus())) {
      throw new IllegalStateException("Não é permitido editar um reboque em operação.");
    }

    reboque.setPlaca(placa);
    reboque.setModelo(request.modelo().trim());
    reboque.setCapacidadeKg(request.capacidadeKg());
    reboque.setAtualizadoEm(LocalDateTime.now());

    return montar(reboqueRepository.save(reboque));
  }

  // =========================================================
  // VINCULAR REBOQUE AO SERVIÇO
  // =========================================================

  @Transactional
  public OperacionalReboqueResponse vincularServico(Long reboqueId, Long servicoId) {

    Reboque reboque = buscarEntidade(reboqueId);

    if (!DISPONIVEL.equals(reboque.getStatus()) || reboque.getServicoId() != null) {

      throw new IllegalStateException("O reboque não está disponível.");
    }

    Servicos servico =
        servicosRepository
            .findById(servicoId)
            .orElseThrow(() -> new IllegalArgumentException("Serviço não encontrado."));

    if (!"ACEITO".equals(servico.getStatus()) && !"EM_VIAGEM".equals(servico.getStatus())) {

      throw new IllegalStateException("O serviço precisa estar aceito ou em viagem.");
    }

    if (servico.getMotoristaId() == null) {
      throw new IllegalStateException("O serviço não possui motorista designado.");
    }

    if (reboqueRepository.existsByServicoId(servicoId)) {
      throw new IllegalStateException("O serviço já possui um reboque vinculado.");
    }

    var authentication =
        org.springframework.security.core.context.SecurityContextHolder.getContext()
            .getAuthentication();
    if (authentication != null) {
      var usuario = usuarios.findByEmail(authentication.getName()).orElseThrow();
      auditorias.save(
          new com.nexora.backend.administrativo.auditoria.Auditoria(
              usuario.getId(),
              "VINCULAR_SERVICO",
              "REBOQUE",
              reboqueId,
              null,
              Long.toString(servicoId)));
    }
    reboque.setServicoId(servicoId);
    reboque.setStatus(EM_OPERACAO);
    reboque.setAtualizadoEm(LocalDateTime.now());

    return montar(reboqueRepository.save(reboque));
  }

  // =========================================================
  // LIBERAR REBOQUE
  // =========================================================

  @Transactional
  public OperacionalReboqueResponse liberar(Long id) {

    Reboque reboque = buscarEntidade(id);

    if (!EM_OPERACAO.equals(reboque.getStatus()) || reboque.getServicoId() == null) {

      throw new IllegalStateException("Este reboque não possui serviço em operação.");
    }

    Servicos servico =
        servicosRepository
            .findById(reboque.getServicoId())
            .orElseThrow(() -> new IllegalStateException("Serviço vinculado não encontrado."));

    if ("ACEITO".equals(servico.getStatus()) || "EM_VIAGEM".equals(servico.getStatus())) {

      throw new IllegalStateException("Não é permitido liberar um reboque com serviço ativo.");
    }

    reboque.setServicoId(null);
    reboque.setStatus(DISPONIVEL);
    reboque.setAtualizadoEm(LocalDateTime.now());

    return montar(reboqueRepository.save(reboque));
  }

  // =========================================================
  // ENVIAR PARA MANUTENÇÃO
  // =========================================================

  @Transactional
  public OperacionalReboqueResponse enviarManutencao(Long id) {

    Reboque reboque = buscarEntidade(id);

    if (!DISPONIVEL.equals(reboque.getStatus()) || reboque.getServicoId() != null) {

      throw new IllegalStateException("Somente reboques disponíveis podem entrar em manutenção.");
    }

    reboque.setStatus(MANUTENCAO);
    reboque.setAtualizadoEm(LocalDateTime.now());

    return montar(reboqueRepository.save(reboque));
  }

  // =========================================================
  // FINALIZAR MANUTENÇÃO
  // =========================================================

  @Transactional
  public OperacionalReboqueResponse finalizarManutencao(Long id) {

    Reboque reboque = buscarEntidade(id);

    if (!MANUTENCAO.equals(reboque.getStatus())) {
      throw new IllegalStateException("O reboque não está em manutenção.");
    }

    reboque.setStatus(DISPONIVEL);
    reboque.setAtualizadoEm(LocalDateTime.now());

    return montar(reboqueRepository.save(reboque));
  }

  // =========================================================
  // MÉTODOS AUXILIARES
  // =========================================================

  private Reboque buscarEntidade(Long id) {

    return reboqueRepository
        .findById(id)
        .orElseThrow(() -> new IllegalArgumentException("Reboque não encontrado."));
  }

  private String normalizarPlaca(String placa) {

    return placa.trim().toUpperCase(Locale.ROOT);
  }

  private void validarStatus(String status) {

    if (!DISPONIVEL.equals(status) && !EM_OPERACAO.equals(status) && !MANUTENCAO.equals(status)) {

      throw new IllegalArgumentException("Status de reboque inválido.");
    }
  }

  public record Historico(
      Long id,
      String codigo,
      String tipoServico,
      String motoristaNome,
      LocalDateTime dataInicio,
      LocalDateTime dataConclusao,
      String situacao) {}

  @Transactional(readOnly = true)
  public java.util.List<Historico> historico(Long id) {
    var reboque = buscarEntidade(id);
    java.util.Set<Long> ids = new java.util.LinkedHashSet<>();
    auditorias
        .findByEntidadeAndRegistroIdAndAcaoOrderByDataHoraDesc("REBOQUE", id, "VINCULAR_SERVICO")
        .forEach(
            a -> {
              try {
                ids.add(Long.valueOf(a.getValorNovo()));
              } catch (NumberFormatException ignored) {
              }
            });
    if (reboque.getServicoId() != null) ids.add(reboque.getServicoId());
    return ids.stream()
        .map(servicosRepository::findById)
        .flatMap(opcional -> opcional.stream())
        .map(
            v -> {
              String nome =
                  v.getMotoristaId() == null
                      ? null
                      : motoristas
                          .findById(v.getMotoristaId())
                          .flatMap(m -> usuarios.findById(m.getUsuarioId()))
                          .map(usuario -> usuario.getNome())
                          .orElse(null);
              return new Historico(
                  v.getId(),
                  "OS-" + v.getId(),
                  "TRANSPORTE",
                  nome,
                  v.getAceitoEm(),
                  "CONCLUIDO".equals(v.getStatus()) ? v.getAtualizadoEm() : null,
                  v.getStatus());
            })
        .toList();
  }

  private OperacionalReboqueResponse montar(Reboque reboque) {
    var response = OperacionalReboqueResponse.from(reboque);
    if (reboque.getServicoId() == null) return response;
    var servico = servicosRepository.findById(reboque.getServicoId()).orElse(null);
    if (servico == null) return response;
    String nome =
        servico.getMotoristaId() == null
            ? null
            : motoristas
                .findById(servico.getMotoristaId())
                .flatMap(m -> usuarios.findById(m.getUsuarioId()))
                .map(usuario -> usuario.getNome())
                .orElse(null);
    return response.comMotorista(
        nome, "EM_VIAGEM".equals(servico.getStatus()) ? "EM_ROTA" : response.situacao());
  }
}
