package com.nexora.backend.reboque;
import java.util.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
public interface ChamadoReboqueRepository extends JpaRepository<ChamadoReboque,Long>{
 Optional<ChamadoReboque> findByOcorrenciaId(Long id);
 Optional<ChamadoReboque> findByOrigemAtendimentoId(Long id);
 List<ChamadoReboque> findByStatusOrderByCriadoEmDesc(String status);
 List<ChamadoReboque> findByMotoristaIdOrderByCriadoEmDesc(Long id);
 boolean existsByMotoristaIdAndStatusIn(Long id,Collection<String> status);
 @Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
 @Query("select c from ChamadoReboque c where c.id=:id")
 Optional<ChamadoReboque> bloquear(@Param("id") Long id);
}
