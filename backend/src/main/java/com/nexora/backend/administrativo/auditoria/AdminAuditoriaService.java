
package com.nexora.backend.administrativo.auditoria;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
public class AdminAuditoriaService {

    private final JdbcTemplate jdbc;

    public AdminAuditoriaService(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    private final RowMapper<AdminAuditoriaResponse> mapper =
            (rs, rowNum) -> new AdminAuditoriaResponse(
                    rs.getLong("id"),
                    rs.getLong("usuario_id"),
                    rs.getString("usuario_nome"),
                    rs.getString("setor"),
                    rs.getString("acao"),
                    rs.getString("entidade"),
                    rs.getObject("registro_id") == null
                            ? null
                            : rs.getLong("registro_id"),
                    rs.getString("valor_anterior"),
                    rs.getString("valor_novo"),
                    rs.getTimestamp("data_hora")
                            .toLocalDateTime()
            );

    // =====================================================
    // CONSULTAR LOGS
    // =====================================================

    @Transactional(readOnly = true)
    public List<AdminAuditoriaResponse> listar(
            Long usuarioId,
            String acao,
            String entidade,
            int pagina,
            int tamanho, String setor
    ) {

        if (pagina < 0 || tamanho < 1 || tamanho > 100) {
            throw new IllegalArgumentException(
                    "Paginação inválida"
            );
        }

        StringBuilder sql = new StringBuilder("""
            SELECT
                id,
                usuario_id,usuario_nome,setor,
                acao,
                entidade,
                registro_id,
                valor_anterior,
                valor_novo,
                data_hora
            FROM nexora.nexo_logs_auditoria
            WHERE UPPER(TRIM(setor)) IN ('CENTRAL', 'FINANCEIRO', 'OPERACIONAL')
            """);

        List<Object> parametros = new ArrayList<>();

        if (usuarioId != null) {
            sql.append(" AND usuario_id = ?");
            parametros.add(usuarioId);
        }

        if (acao != null && !acao.isBlank()) {
            sql.append(" AND UPPER(acao) = UPPER(?)");
            parametros.add(acao.trim());
        }

        if (entidade != null && !entidade.isBlank()) {
            sql.append(" AND UPPER(entidade) = UPPER(?)");
            parametros.add(entidade.trim());
        }

        if(setor!=null&&!setor.isBlank()) {
            if(!java.util.Set.of("CENTRAL","FINANCEIRO","OPERACIONAL").contains(setor.trim().toUpperCase(java.util.Locale.ROOT)))throw new IllegalArgumentException("Setor inválido.");
            sql.append(" AND UPPER(TRIM(setor)) = ?");parametros.add(setor.trim().toUpperCase(java.util.Locale.ROOT));
        }
        sql.append(" ORDER BY data_hora DESC, id DESC");
        sql.append(" LIMIT ? OFFSET ?");

        parametros.add(tamanho);
        parametros.add((long) pagina * tamanho);

        return jdbc.query(
                sql.toString(),
                mapper,
                parametros.toArray()
        );
    }

    // =====================================================
    // TOTAL DE REGISTROS
    // =====================================================

    @Transactional(readOnly = true)
    public long total(Long usuarioId,String acao,String entidade,String setor) {
        StringBuilder sql=new StringBuilder("SELECT COUNT(*) FROM nexora.nexo_logs_auditoria WHERE UPPER(TRIM(setor)) IN ('CENTRAL','FINANCEIRO','OPERACIONAL')");
        List<Object> parametros=new ArrayList<>();
        if(usuarioId!=null){sql.append(" AND usuario_id = ?");parametros.add(usuarioId);}
        if(acao!=null&&!acao.isBlank()){sql.append(" AND UPPER(acao) = UPPER(?)");parametros.add(acao.trim());}
        if(entidade!=null&&!entidade.isBlank()){sql.append(" AND UPPER(entidade) = UPPER(?)");parametros.add(entidade.trim());}
        if(setor!=null&&!setor.isBlank()){
            if(!java.util.Set.of("CENTRAL","FINANCEIRO","OPERACIONAL").contains(setor.trim().toUpperCase(java.util.Locale.ROOT)))throw new IllegalArgumentException("Setor inválido.");
            sql.append(" AND UPPER(TRIM(setor)) = ?");parametros.add(setor.trim().toUpperCase(java.util.Locale.ROOT));
        }
        Long n=jdbc.queryForObject(sql.toString(),Long.class,parametros.toArray());return n==null?0:n;
    }
}
