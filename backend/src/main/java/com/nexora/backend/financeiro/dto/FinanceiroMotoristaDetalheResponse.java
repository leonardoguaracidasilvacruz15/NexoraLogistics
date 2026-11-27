package com.nexora.backend.financeiro.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record FinanceiroMotoristaDetalheResponse(
    Long id,
    String nome,
    String cpf,
    String cidade,
    String uf,
    String email,
    String telefone,
    String categoriaCnh,
    LocalDate validadeCnh,
    String veiculoDescricao,
    LocalDateTime cadastradoEm,
    Boolean ativo,
    String statusOperacional,
    List<Servico> servicos) {
  public record Servico(
      Long servicoId,
      Long contratacaoId,
      String origemCidade,
      String origemUf,
      String destinoCidade,
      String destinoUf,
      String tipoCarga,
      LocalDate dataDesejada,
      BigDecimal valorContratacao,
      String status,
      LocalDateTime aceitoEm) {}
}
