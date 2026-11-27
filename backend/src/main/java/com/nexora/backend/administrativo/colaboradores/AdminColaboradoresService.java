
package com.nexora.backend.administrativo.colaboradores;

import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class AdminColaboradoresService {

    private final JdbcTemplate jdbc;

    public AdminColaboradoresService(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    // =====================================================
    // CONSULTA BASE DOS COLABORADORES
    // =====================================================

    private static final String CONSULTA = """
        SELECT
            s.id,
            u.id AS usuario_id,
            u.nome,
            u.email,
            s.nome_setor,
            s.cargo,
            s.nivel_acesso,
            u.ativo,u.bloqueado,
            s.data_admissao
        FROM nexora.nexo_setores s
        INNER JOIN nexora.nexo_usuarios_auth u
            ON u.id = s.usuario_id
        """;

    private final org.springframework.jdbc.core.RowMapper
            <AdminColaboradorResponse> mapper = (rs, rowNum) ->
            new AdminColaboradorResponse(
                    rs.getLong("id"),
                    rs.getLong("usuario_id"),
                    rs.getString("nome"),
                    rs.getString("email"),
                    rs.getString("nome_setor"),
                    rs.getString("cargo"),
                    rs.getInt("nivel_acesso"),
                    rs.getBoolean("ativo"),
                    rs.getBoolean("bloqueado"),
                    rs.getDate("data_admissao") == null
                            ? null
                            : rs.getDate("data_admissao")
                                .toLocalDate()
            );

    // =====================================================
    // LISTAR COLABORADORES
    // =====================================================

    @Transactional(readOnly = true)
    public List<AdminColaboradorResponse> listar() {

        return jdbc.query(
                CONSULTA + " ORDER BY u.nome ASC",
                mapper
        );
    }

    // =====================================================
    // CONSULTAR COLABORADOR
    // =====================================================

    @Transactional(readOnly = true)
    public AdminColaboradorResponse buscar(Long id) {

        return jdbc.query(
                CONSULTA + " WHERE s.id = ?",
                mapper,
                id
        ).stream().findFirst().orElseThrow(() ->
                new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Colaborador não encontrado"
                )
        );
    }

    // =====================================================
    // ATUALIZAR COLABORADOR
    // =====================================================

    @Transactional
    public  AdminColaboradorResponse atualizar(
            Long id,
            AdminColaboradorRequest request,
            String emailAutenticado
    ) {

        AdminColaboradorResponse atual = buscar(id);

        String nome = request.nome().trim();
        String email = request.email().trim().toLowerCase();
        String cargo = request.cargo().trim();

        if (request.nivelAcesso() < 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Nível de acesso inválido"
            );
        }

        // Impedir e-mail utilizado por outro usuário.
        Integer quantidade = jdbc.queryForObject(
                """
                SELECT COUNT(*)
                FROM nexora.nexo_usuarios_auth
                WHERE LOWER(email) = ?
                  AND id <> ?
                """,
                Integer.class,
                email,
                atual.usuarioId()
        );

        if (quantidade != null && quantidade > 0) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "E-mail já cadastrado"
            );
        }

        try {

            // Atualiza apenas os campos permitidos.
            int usuariosAtualizados = jdbc.update(
                    """
                    UPDATE nexora.nexo_usuarios_auth
                    SET nome = ?,
                        email = ?,
                        ativo = ?,
                        atualizado_em = CURRENT_TIMESTAMP
                    WHERE id = ?
                    """,
                    nome,
                    email,
                    request.ativo(),
                    atual.usuarioId()
            );

            if (usuariosAtualizados != 1) {
                throw new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Usuário não encontrado"
                );
            }

            int setoresAtualizados = jdbc.update(
                    """
                    UPDATE nexora.nexo_setores
                    SET cargo = ?,
                        nivel_acesso = ?,
                        data_admissao = ?
                    WHERE id = ?
                    """,
                    cargo,
                    request.nivelAcesso(),
                    request.dataAdmissao() == null
                            ? null
                            : java.sql.Date.valueOf(
                                request.dataAdmissao()
                            ),
                    id
            );

            if (setoresAtualizados != 1) {
                throw new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Registro do setor não encontrado"
                );
            }

        } catch (DuplicateKeyException ex) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "E-mail já cadastrado",
                    ex
            );
        }

        return buscar(id);
    }

    @Transactional
    public AdminColaboradorResponse situacao(Long id,String situacao,String autor) {
        var atual=buscar(id);
        if(atual.email().equalsIgnoreCase(autor))throw new ResponseStatusException(HttpStatus.CONFLICT,"Não é permitido desativar a própria conta.");
        boolean ativo=!"INATIVO".equals(situacao),bloqueado="AFASTADO".equals(situacao);
        jdbc.update("UPDATE nexora.nexo_usuarios_auth SET ativo=?,bloqueado=?,atualizado_em=CURRENT_TIMESTAMP WHERE id=?",ativo,bloqueado,atual.usuarioId());
        return buscar(id);
    }
}
