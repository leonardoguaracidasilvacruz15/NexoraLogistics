
package com.nexora.backend.administrativo.colaboradores;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public record AdminColaboradorRequest(

        @NotBlank(message = "Nome obrigatório")
        String nome,

        @NotBlank(message = "E-mail obrigatório")
        @Email(message = "E-mail inválido")
        String email,

        @NotBlank(message = "Cargo obrigatório")
        String cargo,

        @NotNull(message = "Nível de acesso obrigatório")
        Integer nivelAcesso,

        @NotNull(message = "Situação obrigatória")
        Boolean ativo,

        LocalDate dataAdmissao

) {}
