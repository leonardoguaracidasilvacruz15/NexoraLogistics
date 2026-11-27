package com.nexora.backend.autenticacao.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record VerificacaoUsuarioRequest(

        @NotBlank
        @Email
        String email,

        @NotBlank
        @Pattern(
                regexp = "\\d{6}",
                message = "Código deve possuir 6 números"
        )
        String codigo

) {}