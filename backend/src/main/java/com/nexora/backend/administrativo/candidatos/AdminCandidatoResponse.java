
package com.nexora.backend.administrativo.candidatos;

import java.time.LocalDateTime;

public record AdminCandidatoResponse(

        Long id,
        String nome,
        String email,
        String telefone,
        String vaga,
        String status,
        LocalDateTime entrevistaEm,
        LocalDateTime criadoEm,
        LocalDateTime atualizadoEm

) {

    public static AdminCandidatoResponse from(Candidato candidato) {

        return new AdminCandidatoResponse(
                candidato.getId(),
                candidato.getNome(),
                candidato.getEmail(),
                candidato.getTelefone(),
                candidato.getVaga(),
                candidato.getStatus(),
                candidato.getEntrevistaEm(),
                candidato.getCriadoEm(),
                candidato.getAtualizadoEm()
        );
    }
}
