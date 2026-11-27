package com.nexora.backend.administrativo.auditoria;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface AuditoriaRepository extends JpaRepository<Auditoria, Long> {
  java.util.List<Auditoria> findByEntidadeAndRegistroIdAndAcaoOrderByDataHoraDesc(
      String entidade, Long registroId, String acao);

  @Query(
      """
      SELECT a
      FROM Auditoria a
      WHERE (:usuarioId IS NULL
             OR a.usuarioId = :usuarioId)
        AND (:acao IS NULL
             OR UPPER(a.acao) = UPPER(:acao))
        AND (:entidade IS NULL
             OR UPPER(a.entidade) = UPPER(:entidade))
      """)
  Page<Auditoria> pesquisar(
      @Param("usuarioId") Long usuarioId,
      @Param("acao") String acao,
      @Param("entidade") String entidade,
      Pageable pageable);
}
