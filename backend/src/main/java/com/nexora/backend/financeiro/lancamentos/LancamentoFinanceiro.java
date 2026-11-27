package com.nexora.backend.financeiro.lancamentos;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.*;

@Entity
@Table(name="nexo_lancamentos_financeiros", schema="nexora")
public class LancamentoFinanceiro {
  @Id @GeneratedValue(strategy=GenerationType.IDENTITY) Long id;
  @Column(nullable=false, unique=true, length=100) String chave;
  @Column(nullable=false, length=20) String tipo;
  @Column(nullable=false, length=1000) String descricao;
  @Column(nullable=false, precision=14, scale=2) BigDecimal valor;
  @Column(nullable=false) LocalDate data;
  @Column(nullable=false, length=20) String origem;
  @Column(name="contratacao_id") Long contratacaoId;
  @Column(nullable=false) boolean simulado;
  @Column(name="criado_em",nullable=false) LocalDateTime criadoEm;
  @Column(name="criado_por") String criadoPor;
}
