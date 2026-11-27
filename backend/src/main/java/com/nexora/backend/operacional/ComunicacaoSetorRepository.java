
package com.nexora.backend.operacional;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ComunicacaoSetorRepository
        extends JpaRepository<ComunicacaoSetor, Long> {

    // MENSAGENS RECEBIDAS PELO SETOR
    List<ComunicacaoSetor>
    findBySetorDestinoIgnoreCaseOrderByCriadoEmDesc(
            String setorDestino
    );

    // MENSAGENS ENVIADAS PELO FUNCIONÁRIO
    List<ComunicacaoSetor>
    findByRemetenteUsuarioIdOrderByCriadoEmDesc(
            Long remetenteUsuarioId
    );
}
