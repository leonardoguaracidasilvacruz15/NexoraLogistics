
package com.nexora.backend.administrativo.setores;

import com.nexora.backend.setores.Setor;
import com.nexora.backend.autenticacao.model.UsuarioAuth;
import com.nexora.backend.operacional.ComunicacaoSetor;

import java.time.LocalDateTime;

public record AdminSetorResponse(

        Long id,
        Long usuarioId,
        String nome,
        String email,
        String nomeSetor,
        String cargo,
        Integer nivelAcesso,
        Boolean ativo,
        Boolean bloqueado

) {

    // =========================================================
    // CONVERTER SETOR + USUÁRIO EM RESPONSE
    // =========================================================

    public static AdminSetorResponse from(
            Setor setor,
            UsuarioAuth usuario
    ) {

        return new AdminSetorResponse(
                setor.getId(),
                setor.getUsuarioId(),
                usuario != null ? usuario.getNome() : null,
                usuario != null ? usuario.getEmail() : null,
                setor.getNomeSetor(),
                setor.getCargo(),
                setor.getNivelAcesso(),
                usuario != null ? usuario.getAtivo() : null,
                usuario != null ? usuario.getBloqueado() : null
        );
    }

    // =========================================================
    // RESPONSE DE COMUNICAÇÕES
    // =========================================================

    public record Comunicacao(

            Long id,
            Long remetenteUsuarioId,
            String setorOrigem,
            String setorDestino,
            String assunto,
            String mensagem,
            LocalDateTime criadoEm

    ) {

        public static Comunicacao from(
                ComunicacaoSetor comunicacao
        ) {

            return new Comunicacao(
                    comunicacao.getId(),
                    comunicacao.getRemetenteUsuarioId(),
                    comunicacao.getSetorOrigem(),
                    comunicacao.getSetorDestino(),
                    comunicacao.getAssunto(),
                    comunicacao.getMensagem(),
                    comunicacao.getCriadoEm()
            );
        }
    }
}
