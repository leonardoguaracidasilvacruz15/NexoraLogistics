package com.nexora.backend.financeiro.tickets;
import jakarta.persistence.*;
import java.time.LocalDateTime;
@Entity @Table(name="nexo_ticket_mensagens",schema="nexora",uniqueConstraints=@UniqueConstraint(columnNames={"ticket_id","chave"}))
public class MensagemTicketFinanceiro {
  @Id @GeneratedValue(strategy=GenerationType.IDENTITY) Long id;
  @Column(name="ticket_id",nullable=false) Long ticketId;
  @Column(nullable=false,length=36) String chave;
  @Column(nullable=false,length=20) String remetente;
  @Column(name="usuario_id",nullable=false) Long usuarioId;
  @Column(name="nome_remetente",nullable=false) String nomeRemetente;
  @Column(nullable=false,length=4000) String mensagem;
  @Column(name="enviada_em",nullable=false) LocalDateTime enviadaEm;
}
