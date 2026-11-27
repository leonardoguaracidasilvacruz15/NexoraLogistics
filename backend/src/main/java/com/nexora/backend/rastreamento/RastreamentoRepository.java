package com.nexora.backend.rastreamento;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RastreamentoRepository extends JpaRepository<Rastreamento, Long> {
  Optional<Rastreamento> findFirstByMotoristaIdOrderByAtualizadoEmDescIdDesc(Long motoristaId);

  // =========================================================
  // BUSCAR POSIÇÃO ATUAL PELA CONTRATAÇÃO
  // =========================================================

  Optional<Rastreamento> findByContratacaoId(Long contratacaoId);

  // =========================================================
  // BUSCAR POSIÇÃO ATUAL PELO MOTORISTA
  // =========================================================

  Optional<Rastreamento> findByMotoristaId(Long motoristaId);

  // =========================================================
  // VERIFICAR SE JÁ EXISTE RASTREAMENTO DA CONTRATAÇÃO
  // =========================================================

  boolean existsByContratacaoId(Long contratacaoId);
}
