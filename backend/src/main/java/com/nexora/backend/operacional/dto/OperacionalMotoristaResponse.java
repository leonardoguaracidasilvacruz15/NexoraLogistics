package com.nexora.backend.operacional.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class OperacionalMotoristaResponse {
  private final Boolean habilitadoReboque;
  public Boolean getHabilitadoReboque(){return habilitadoReboque;}

  // =========================================================
  // IDENTIFICAÇÃO
  // =========================================================

  private final Long motoristaId;
  private final Long usuarioId;
  private final String nome;
  private final String email;
  private final String telefone;

  // =========================================================
  // CADASTRO
  // =========================================================

  private final String categoriaCnh;
  private final LocalDate validadeCnh;
  private final String cidade;
  private final String uf;
  private final String statusCadastro;
  private final Boolean usuarioAtivo;
  private final Boolean usuarioBloqueado;

  // =========================================================
  // ATENDIMENTO
  // =========================================================

  private final String situacaoAtendimento;
  private final Long servicoAtivoId;
  private final Long contratacaoAtivaId;
  private final String statusServicoAtivo;
  private final int totalServicos;

  // =========================================================
  // CONSTRUTOR
  // =========================================================

  public OperacionalMotoristaResponse(
      Long motoristaId,
      Long usuarioId,
      String nome,
      String email,
      String telefone,
      String categoriaCnh,
      LocalDate validadeCnh,
      String cidade,
      String uf,
      String statusCadastro,
      Boolean usuarioAtivo,
      Boolean usuarioBloqueado,
      String situacaoAtendimento,
      Long servicoAtivoId,
      Long contratacaoAtivaId,
      String statusServicoAtivo,
      int totalServicos,Boolean habilitadoReboque) {
    this.habilitadoReboque=habilitadoReboque;
    this.motoristaId = motoristaId;
    this.usuarioId = usuarioId;
    this.nome = nome;
    this.email = email;
    this.telefone = telefone;
    this.categoriaCnh = categoriaCnh;
    this.validadeCnh = validadeCnh;
    this.cidade = cidade;
    this.uf = uf;
    this.statusCadastro = statusCadastro;
    this.usuarioAtivo = usuarioAtivo;
    this.usuarioBloqueado = usuarioBloqueado;
    this.situacaoAtendimento = situacaoAtendimento;
    this.servicoAtivoId = servicoAtivoId;
    this.contratacaoAtivaId = contratacaoAtivaId;
    this.statusServicoAtivo = statusServicoAtivo;
    this.totalServicos = totalServicos;
  }

  // =========================================================
  // GETTERS
  // =========================================================

  public Long getMotoristaId() {
    return motoristaId;
  }

  public Long getUsuarioId() {
    return usuarioId;
  }

  public String getNome() {
    return nome;
  }

  public String getEmail() {
    return email;
  }

  public String getTelefone() {
    return telefone;
  }

  public String getCategoriaCnh() {
    return categoriaCnh;
  }

  public LocalDate getValidadeCnh() {
    return validadeCnh;
  }

  public String getCidade() {
    return cidade;
  }

  public String getUf() {
    return uf;
  }

  public String getStatusCadastro() {
    return statusCadastro;
  }

  public Boolean getUsuarioAtivo() {
    return usuarioAtivo;
  }

  public Boolean getUsuarioBloqueado() {
    return usuarioBloqueado;
  }

  public String getSituacaoAtendimento() {
    return situacaoAtendimento;
  }

  public Long getServicoAtivoId() {
    return servicoAtivoId;
  }

  public Long getContratacaoAtivaId() {
    return contratacaoAtivaId;
  }

  public String getStatusServicoAtivo() {
    return statusServicoAtivo;
  }

  public int getTotalServicos() {
    return totalServicos;
  }

  // =========================================================
  // HISTÓRICO DE SERVIÇOS
  // =========================================================

  public record HistoricoServico(
      Long servicoId,
      Long contratacaoId,
      String status,
      LocalDateTime liberadoEm,
      LocalDateTime aceitoEm,
      LocalDateTime atualizadoEm) {}
}
