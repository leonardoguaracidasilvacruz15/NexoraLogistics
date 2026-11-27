package com.nexora.backend.compartilhado.oficio;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "nexo_oficios", schema = "nexora")
public class Oficio {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(name = "remetente_usuario_id", nullable = false)
  private Long remetenteUsuarioId;

  @Column(nullable = false, length = 30)
  private String remetente;

  @Column(nullable = false, length = 30)
  private String destinatario;

  @Column(nullable = false, length = 120)
  private String assunto;

  @Column(nullable = false, length = 4000)
  private String descricao;

  @Column(name = "data_envio", nullable = false)
  private LocalDateTime dataEnvio;

  @Column(nullable = false, length = 20)
  private String status;

  @Column(name = "nome_arquivo", length = 255)
  private String nomeArquivo;

  @Column(name = "tipo_arquivo", length = 150)
  private String tipoArquivo;

  @Column(name = "conteudo_arquivo", columnDefinition = "bytea")
  private byte[] conteudoArquivo;

  public Oficio() {}

  public Oficio(
      Long usuario,
      String remetente,
      String destinatario,
      String assunto,
      String descricao,
      String nome,
      String tipo,
      byte[] conteudo) {
    this.remetenteUsuarioId = usuario;
    this.remetente = remetente;
    this.destinatario = destinatario;
    this.assunto = assunto;
    this.descricao = descricao;
    this.dataEnvio = LocalDateTime.now();
    this.status = "ENVIADO";
    this.nomeArquivo = nome;
    this.tipoArquivo = tipo;
    this.conteudoArquivo = conteudo;
  }

  public Long getId() {
    return id;
  }

  public Long getRemetenteUsuarioId() {
    return remetenteUsuarioId;
  }

  public String getRemetente() {
    return remetente;
  }

  public String getDestinatario() {
    return destinatario;
  }

  public String getAssunto() {
    return assunto;
  }

  public String getDescricao() {
    return descricao;
  }

  public LocalDateTime getDataEnvio() {
    return dataEnvio;
  }

  public String getStatus() {
    return status;
  }

  public String getNomeArquivo() {
    return nomeArquivo;
  }

  public String getTipoArquivo() {
    return tipoArquivo;
  }

  public byte[] getConteudoArquivo() {
    return conteudoArquivo;
  }

  public void visualizar() {
    status = "VISUALIZADO";
  }
}
