
package com.nexora.backend.setores;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SetorRepository
        extends JpaRepository<Setor, Long> {

    List<Setor> findAllByUsuarioId(Long usuarioId);

    boolean existsByUsuarioIdAndNomeSetorIgnoreCase(
            Long usuarioId,
            String nomeSetor
    );
}
