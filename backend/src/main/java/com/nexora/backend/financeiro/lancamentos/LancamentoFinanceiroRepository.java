package com.nexora.backend.financeiro.lancamentos;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
public interface LancamentoFinanceiroRepository extends JpaRepository<LancamentoFinanceiro,Long> {
  Optional<LancamentoFinanceiro> findByChave(String chave);
  List<LancamentoFinanceiro> findAllByOrderByDataDescIdDesc();
}
