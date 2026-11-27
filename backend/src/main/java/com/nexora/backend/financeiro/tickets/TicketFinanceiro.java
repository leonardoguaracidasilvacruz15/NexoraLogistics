package com.nexora.backend.financeiro.tickets;
import jakarta.persistence.*;
import java.time.LocalDateTime;
@Entity @Table(name="nexo_tickets_financeiros",schema="nexora")
public class TicketFinanceiro {
  @Column(name="atendimento_id",unique=true) Long atendimentoId;
  @Id @GeneratedValue(strategy=GenerationType.IDENTITY) Long id;
  @Column(name="cliente_id",nullable=false) Long clienteId;
  @Column(name="contratacao_id") Long contratacaoId;
  @Column(name="estorno_id",unique=true) Long estornoId;
  @Column(nullable=false,length=20) String tipo;
  @Column(nullable=false,length=150) String assunto;
  @Column(nullable=false,length=30) String status;
  @Column(nullable=false,unique=true,length=36) String chave;
  @Column(name="criado_por",nullable=false) String criadoPor;
  @Column(name="criado_em",nullable=false) LocalDateTime criadoEm;
  @Column(name="atualizado_em",nullable=false) LocalDateTime atualizadoEm;
}
