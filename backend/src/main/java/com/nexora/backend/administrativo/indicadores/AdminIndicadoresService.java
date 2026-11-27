package com.nexora.backend.administrativo.indicadores;

import java.math.BigDecimal;
import java.util.List;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminIndicadoresService {

  private final JdbcTemplate jdbc;

  public AdminIndicadoresService(JdbcTemplate jdbc) {
    this.jdbc = jdbc;
  }

  // =====================================================
  // CONTADORES
  // =====================================================

  private long contar(String sql) {
    Long total = jdbc.queryForObject(sql, Long.class);
    return total == null ? 0L : total;
  }

  // =====================================================
  // INDICADORES GERAIS
  // =====================================================

  @Transactional(readOnly = true)
  public AdminIndicadoresResponse consultar() {

    long clientes =
        contar(
            """
                SELECT COUNT(*)
                FROM nexora.nexo_usuarios_auth
                WHERE UPPER(tipo_usuario) = 'CLIENTE'
            """);

    long colaboradores =
        contar(
            """
                SELECT COUNT(DISTINCT usuario_id)
                FROM nexora.nexo_setores
            """);

    long motoristas =
        contar(
            """
                SELECT COUNT(*)
                FROM nexora.nexo_usuarios_auth
                WHERE UPPER(tipo_usuario) = 'MOTORISTA'
            """);

    long reboques =
        contar(
            """
                SELECT COUNT(*)
                FROM nexora.nexo_reboques
            """);

    long reboquesRealizados =
        contar(
            """
                SELECT COUNT(*)
                FROM nexora.nexo_motorista_servicos
                WHERE UPPER(status) IN ('CONCLUIDO', 'CONCLUIDA', 'FINALIZADO')
            """);

    long pedidos =
        contar(
            """
                SELECT COUNT(*)
                FROM nexora.nexo_pedidos
            """);

    long concluidos =
        contar(
            """
                SELECT COUNT(*)
                FROM nexora.nexo_pedidos
                WHERE UPPER(status) IN ('CONCLUIDO', 'CONCLUIDA', 'FINALIZADO')
            """);

    long naoConcluidos = pedidos - concluidos;

    // Valor dos pedidos vinculados às contratações, sem presumir pagamento recebido.
    // Nao equivale necessariamente ao faturamento recebido.
    BigDecimal valorContratacoes =
        jdbc.queryForObject(
            """
            SELECT COALESCE(SUM(p.valor), 0)
            FROM nexora.nexo_pedidos p
            JOIN nexora.nexo_contratar c ON c.id = p.contratacao_id
            """,
            BigDecimal.class);

    if (valorContratacoes == null) {
      valorContratacoes = BigDecimal.ZERO;
    }

    List<AdminIndicadoresResponse.StatusQuantidade> pedidosPorStatus =
        jdbc.query(
            """
            SELECT COALESCE(status, 'SEM_STATUS') AS status,
                   COUNT(*) AS quantidade
            FROM nexora.nexo_pedidos
            GROUP BY status
            ORDER BY quantidade DESC
            """,
            (rs, rowNum) ->
                new AdminIndicadoresResponse.StatusQuantidade(
                    rs.getString("status"), rs.getLong("quantidade")));

    return new AdminIndicadoresResponse(
        clientes,
        colaboradores,
        motoristas,
        reboques,
        reboquesRealizados,
        pedidos,
        concluidos,
        naoConcluidos,
        valorContratacoes,
        pedidosPorStatus);
  }
}
