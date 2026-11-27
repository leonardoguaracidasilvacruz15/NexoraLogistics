
package com.nexora.backend.administrativo.candidatos;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

public record AdminCandidatoRequest(

        @NotBlank
        @Size(max = 150)
        String nome,

        @NotBlank
        @Email
        @Size(max = 150)
        String email,

        @Size(max = 30)
        String telefone,

        @NotBlank
        @Size(max = 120)
        String vaga

) {

    public record Entrevista(

            @NotNull
            @Future
            LocalDateTime dataHora

    ) {
    }
}
