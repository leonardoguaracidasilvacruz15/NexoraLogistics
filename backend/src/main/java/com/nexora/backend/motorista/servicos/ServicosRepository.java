package com.nexora.backend.motorista.servicos;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ServicosRepository extends JpaRepository<Servicos, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select s from Servicos s where s.id = :id")
    Optional<Servicos> bloquearPorId(@Param("id") Long id);

    // =========================================================
    // SERVIÇOS DISPONÍVEIS
    // =========================================================

    List<Servicos> findByStatusOrderByLiberadoEmDesc(String status);

    // =========================================================
    // SERVIÇOS DO MOTORISTA
    // =========================================================

    List<Servicos> findByMotoristaIdOrderByAceitoEmDesc(Long motoristaId);

    // =========================================================
    // SERVIÇO ATIVO DO MOTORISTA
    // =========================================================

    Optional<Servicos> findFirstByMotoristaIdAndStatusInOrderByAtualizadoEmDesc(
            Long motoristaId,
            List<String> status
    );

    // =========================================================
    // CONTRATAÇÃO
    // =========================================================

    Optional<Servicos> findByContratacaoId(Long contratacaoId);

    boolean existsByContratacaoId(Long contratacaoId);

    // =========================================================
    // BLOQUEAR ORDEM DURANTE A ACEITAÇÃO
    // =========================================================

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT s FROM Servicos s WHERE s.contratacaoId = :contratacaoId")
    Optional<Servicos> buscarParaAceitar(@Param("contratacaoId") Long contratacaoId);
}
