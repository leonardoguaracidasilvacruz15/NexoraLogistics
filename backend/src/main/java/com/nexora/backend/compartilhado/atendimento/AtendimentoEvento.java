package com.nexora.backend.compartilhado.atendimento;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "nexo_atendimento_eventos", schema = "nexora")
public class AtendimentoEvento {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(name = "atendimento_id", nullable = false)
  private Long atendimentoId;

  @Column(name = "autor_usuario_id", nullable = false)
  private Long autorUsuarioId;

  @Column(nullable = false, length = 40)
  private String acao;

  @Column(nullable = false, length = 4000)
  private String mensagem;

  @Column(name = "criado_em", nullable = false)
  private LocalDateTime criadoEm;

  public AtendimentoEvento() {}

  public AtendimentoEvento(Long atendimentoId, Long autorUsuarioId, String acao, String mensagem) {
    this.atendimentoId = atendimentoId;
    this.autorUsuarioId = autorUsuarioId;
    this.acao = acao;
    this.mensagem = mensagem;
    this.criadoEm = LocalDateTime.now();
  }

  public Long getId() {
    return id;
  }

  public Long getAtendimentoId() {
    return atendimentoId;
  }

  public Long getAutorUsuarioId() {
    return autorUsuarioId;
  }

  public String getAcao() {
    return acao;
  }

  public String getMensagem() {
    return mensagem;
  }

  public LocalDateTime getCriadoEm() {
    return criadoEm;
  }
}
