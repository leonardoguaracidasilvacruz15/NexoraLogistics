
package com.nexora.backend.administrativo.colaboradores;

import java.time.LocalDate;

public record AdminColaboradorResponse(

        Long id,
        Long usuarioId,
        String nome,
        String email,
        String nomeSetor,
        String cargo,
        Integer nivelAcesso,
        Boolean ativo,
        Boolean bloqueado,
        LocalDate dataAdmissao

) {}
