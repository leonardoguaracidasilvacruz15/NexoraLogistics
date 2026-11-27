package com.nexora.backend.financeiro.tickets;
import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;
public interface MensagemTicketFinanceiroRepository extends JpaRepository<MensagemTicketFinanceiro,Long>{
  List<MensagemTicketFinanceiro> findByTicketIdOrderByEnviadaEmAscIdAsc(Long id);
  Optional<MensagemTicketFinanceiro> findByTicketIdAndChave(Long id,String chave);
  Optional<MensagemTicketFinanceiro> findFirstByTicketIdOrderByEnviadaEmDescIdDesc(Long id);
}
