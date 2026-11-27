package com.nexora.backend.notificacoes;
import jakarta.persistence.*;
import java.time.LocalDateTime;
@Entity @Table(name="nexo_notificacoes",schema="nexora",uniqueConstraints=@UniqueConstraint(columnNames={"usuario_id","chave_evento"}))
public class Notificacao {
  @Id @GeneratedValue(strategy=GenerationType.IDENTITY) Long id;
  @Column(name="usuario_id",nullable=false) Long usuarioId;
  @Column(name="chave_evento",nullable=false,length=160) String chaveEvento;
  @Column(nullable=false,length=150) String titulo;
  @Column(nullable=false,length=1000) String mensagem;
  @Column(nullable=false,length=255) String link;
  @Column(name="criado_em",nullable=false) LocalDateTime criadoEm;
  @Column(name="lida_em") LocalDateTime lidaEm;
}
