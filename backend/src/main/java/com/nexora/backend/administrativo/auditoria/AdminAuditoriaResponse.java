
package com.nexora.backend.administrativo.auditoria;

import java.time.LocalDateTime;

public record AdminAuditoriaResponse(

        Long id,
        Long usuarioId,
        String usuarioNome,
        String setor,
        String acao,
        String entidade,
        Long registroId,
        String valorAnterior,
        String valorNovo,
        LocalDateTime dataHora

) {}
