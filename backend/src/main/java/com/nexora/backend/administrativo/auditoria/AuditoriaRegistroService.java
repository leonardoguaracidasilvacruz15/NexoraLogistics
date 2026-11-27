
package com.nexora.backend.administrativo.auditoria;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

@Service
public class AuditoriaRegistroService {

    private final JdbcTemplate jdbc;

    public AuditoriaRegistroService(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    // =====================================================
    // REGISTRAR AÇÃO
    // =====================================================

    public void registrar(
            Long usuarioId,
            String acao,
            String entidade,
            Long registroId,
            String valorAnterior,
            String valorNovo
    ) {

        if (usuarioId == null) {
            throw new IllegalArgumentException(
                    "Usuário responsável é obrigatório"
            );
        }

        jdbc.update(
                """
                INSERT INTO nexora.nexo_logs_auditoria
                (
                    usuario_id,
                    acao,
                    entidade,
                    registro_id,
                    valor_anterior,
                    valor_novo,
                    data_hora, usuario_nome, setor
                )
                SELECT ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP,u.nome,COALESCE((SELECT min(s.nome_setor) FROM nexora.nexo_setores s WHERE s.usuario_id=u.id),u.tipo_usuario) FROM nexora.nexo_usuarios_auth u WHERE u.id=?
                """,
                usuarioId,
                acao,
                entidade,
                registroId,
                valorAnterior,
                valorNovo,usuarioId
        );
    }
}
