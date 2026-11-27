package com.nexora.backend.financeiro.dto;

public class FinanceiroClienteResponse {

  private final Long id;
  private final Long usuarioId;
  private final String nome;
  private final String email;
  private final String cpf;
  private final String telefone;
  private final String cidade;
  private final String uf;
  private final Boolean ativo;
  private final Boolean bloqueado;

  public FinanceiroClienteResponse(
      Long id,
      Long usuarioId,
      String nome,
      String email,
      String cpf,
      String telefone,
      String cidade,
      String uf,
      Boolean ativo,
      Boolean bloqueado) {
    this.id = id;
    this.usuarioId = usuarioId;
    this.nome = nome;
    this.email = email;
    this.cpf = cpf;
    this.telefone = telefone;
    this.cidade = cidade;
    this.uf = uf;
    this.ativo = ativo;
    this.bloqueado = bloqueado;
  }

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

  public String getCidade() {
    return cidade;
  }

  public String getUf() {
    return uf;
  }

  public Boolean getAtivo() {
    return ativo;
  }

  public Boolean getBloqueado() {
    return bloqueado;
  }
}
