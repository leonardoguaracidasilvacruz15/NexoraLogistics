
package com.nexora.backend.operacional;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ReboqueRepository
        extends JpaRepository<Reboque, Long> {

    // =========================================================
    // BUSCAR POR PLACA
    // =========================================================

    Optional<Reboque> findByPlacaIgnoreCase(String placa);

    boolean existsByPlacaIgnoreCase(String placa);

    // =========================================================
    // FILTRAR POR STATUS
    // =========================================================

    List<Reboque> findByStatusOrderByIdDesc(String status);

    // =========================================================
    // CONSULTAR VÍNCULO COM SERVIÇO
    // =========================================================

    Optional<Reboque> findByServicoId(Long servicoId);

    boolean existsByServicoId(Long servicoId);
}
