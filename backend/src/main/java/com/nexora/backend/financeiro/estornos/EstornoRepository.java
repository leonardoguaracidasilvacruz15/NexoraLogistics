package com.nexora.backend.financeiro.estornos;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
public interface EstornoRepository extends JpaRepository<Estorno,Long> {
  @org.springframework.data.jpa.repository.Query("select e.contratacaoId from Estorno e where e.id = :id")
  Optional<Long> buscarContratacaoId(@org.springframework.data.repository.query.Param("id") Long id);
  Optional<Estorno> findByContratacaoId(Long id);
  List<Estorno> findAllByOrderBySolicitadoEmDesc();
  java.util.List<Estorno> findByClienteIdOrderBySolicitadoEmDesc(Long clienteId);
}
