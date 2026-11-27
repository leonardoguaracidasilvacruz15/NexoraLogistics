package com.nexora.backend.financeiro.dto;

import java.time.LocalDate;

public class FinanceiroMotoristaResponse {

  private final Long id;
  private final Long usuarioId;

  private final String nome;
  private final String email;
  private final String cpf;
  private final String telefone;

  private final String cnh;
  private final String categoriaCnh;
  private final LocalDate validadeCnh;

  private final String cidade;
  private final String uf;

  private final String status;
  private final Boolean ativo;
  private final Boolean bloqueado;

  // =========================================================
  // CONSTRUTOR
  // =========================================================

  public FinanceiroMotoristaResponse(
      Long id,
      Long usuarioId,
      String nome,
      String email,
      String cpf,
      String telefone,
      String cnh,
      String categoriaCnh,
      LocalDate validadeCnh,
      String cidade,
      String uf,
      String status,
      Boolean ativo,
      Boolean bloqueado) {
    this.id = id;
    this.usuarioId = usuarioId;
    this.nome = nome;
    this.email = email;
    this.cpf = cpf;
    this.telefone = telefone;
    this.cnh = cnh;
    this.categoriaCnh = categoriaCnh;
    this.validadeCnh = validadeCnh;
    this.cidade = cidade;
    this.uf = uf;
    this.status = status;
    this.ativo = ativo;
    this.bloqueado = bloqueado;
  }

  // =========================================================
  // GETTERS
  // =========================================================

  public Long getId() {
    return id;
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

  public String getCpf() {
    return cpf;
  }

  public String getTelefone() {
    return telefone;
  }

  public String getCnh() {
    return cnh;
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

  public String getStatus() {
    return status;
  }

  public Boolean getAtivo() {
    return ativo;
  }

  public Boolean getBloqueado() {
    return bloqueado;
  }
}
