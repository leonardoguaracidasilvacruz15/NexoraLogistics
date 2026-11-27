
package com.nexora.backend.administrativo.candidatos;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CandidatoRepository
        extends JpaRepository<Candidato, Long> {

    List<Candidato> findAllByOrderByCriadoEmDesc();

    List<Candidato> findByStatusOrderByCriadoEmDesc(
            String status
    );
}
