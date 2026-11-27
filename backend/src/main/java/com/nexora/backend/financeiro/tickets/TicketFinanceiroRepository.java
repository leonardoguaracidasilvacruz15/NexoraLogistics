package com.nexora.backend.financeiro.tickets;
import java.util.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
public interface TicketFinanceiroRepository extends JpaRepository<TicketFinanceiro,Long>{
  Optional<TicketFinanceiro> findByAtendimentoId(Long id);
  Optional<TicketFinanceiro> findByChave(String chave);
  Optional<TicketFinanceiro> findByEstornoId(Long id);
  List<TicketFinanceiro> findAllByOrderByAtualizadoEmDescIdDesc();
  List<TicketFinanceiro> findByClienteIdOrderByAtualizadoEmDescIdDesc(Long id);
  @Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
  @Query("select t from TicketFinanceiro t where t.id=:id")
  Optional<TicketFinanceiro> bloquear(@Param("id") Long id);
}
