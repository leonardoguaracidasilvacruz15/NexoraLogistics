package com.nexora.backend.atendimento;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AtendimentoRepository extends JpaRepository<Atendimento, Long> {
  @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
  @org.springframework.data.jpa.repository.Query("select a from Atendimento a where a.id = :id")
  Optional<Atendimento> buscarParaAtualizar(
      @org.springframework.data.repository.query.Param("id") Long id);

  // ============================================================
  // NOVO PADRÃO - LISTAR ATENDIMENTOS DO USUÁRIO
  // ============================================================

  List<Atendimento> findByUsuarioIdOrderByCriadoEmDesc(Long usuarioId);

  // ============================================================
  // NOVO PADRÃO - LISTAR POR USUÁRIO E STATUS
  // ============================================================

  List<Atendimento> findByUsuarioIdAndStatusOrderByCriadoEmDesc(Long usuarioId, String status);

  // ============================================================
  // NOVO PADRÃO - BUSCAR ATENDIMENTO DO PRÓPRIO USUÁRIO
  // ============================================================

  Optional<Atendimento> findByIdAndUsuarioId(Long id, Long usuarioId);

  // ============================================================
  // MÉTODOS ANTIGOS DO CLIENTE
  // Mantidos temporariamente para não quebrar o fluxo existente
  // ============================================================

  List<Atendimento> findByClienteIdOrderByCriadoEmDesc(Long clienteId);

  List<Atendimento> findByClienteIdAndStatusOrderByCriadoEmDesc(Long clienteId, String status);

  Optional<Atendimento> findByIdAndClienteId(Long id, Long clienteId);
}
