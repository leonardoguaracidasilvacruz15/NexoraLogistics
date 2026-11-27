package com.nexora.backend.compartilhado.atendimento;

import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AtendimentoEventoRepository extends JpaRepository<AtendimentoEvento, Long> {
  List<AtendimentoEvento> findByAtendimentoIdOrderByCriadoEmAscIdAsc(Long id);

  Optional<AtendimentoEvento> findFirstByAtendimentoIdAndAcaoOrderByCriadoEmDescIdDesc(
      Long id, String acao);

  boolean existsByAtendimentoIdAndAcao(Long id, String acao);
}
