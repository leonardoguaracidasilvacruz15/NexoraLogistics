package com.nexora.backend.financeiro.estornos;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
@Entity
@Table(name="nexo_estornos",schema="nexora")
public class Estorno {
  @Id @GeneratedValue(strategy=GenerationType.IDENTITY) Long id;
  @Column(name="contratacao_id",nullable=false,unique=true) Long contratacaoId;
  @Column(name="cliente_id",nullable=false) Long clienteId;
  @Column(nullable=false,precision=14,scale=2) BigDecimal valor;
  @Column(nullable=false,length=1000) String motivo;
  @Column(nullable=false,length=30) String status;
  @Column(name="solicitado_em",nullable=false) LocalDateTime solicitadoEm;
  @Column(name="decidido_em") LocalDateTime decididoEm;
  @Column(name="decidido_por") String decididoPor;
  @Column(name="observacao_financeiro",length=1000) String observacaoFinanceiro;
  public Long getClienteId(){return clienteId;}
  public Long getContratacaoId(){return contratacaoId;}
}
