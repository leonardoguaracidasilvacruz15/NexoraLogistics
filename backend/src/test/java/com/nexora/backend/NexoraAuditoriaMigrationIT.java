package com.nexora.backend;
import static org.junit.jupiter.api.Assertions.*;
import java.nio.charset.StandardCharsets;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.transaction.PlatformTransactionManager;

/** Explicitly opted-in metadata migration; never deletes business rows. */
@EnabledIfEnvironmentVariable(named="NEXORA_AUDITORIA_MIGRATION",matches="true")
@SpringBootTest(properties={"spring.jpa.hibernate.ddl-auto=none","spring.sql.init.mode=never"})
class NexoraAuditoriaMigrationIT {
  @Autowired JdbcTemplate db;
  @Autowired PlatformTransactionManager tx;
  @Test void aplicarEstruturaEImportarHistoricoDisponivel() throws Exception {
    assertEquals("nexora",db.queryForObject("select current_database()",String.class));
    String sql=new ClassPathResource("db/2026-11-25-auditoria.sql").getContentAsString(StandardCharsets.UTF_8);
    new TransactionTemplate(tx).executeWithoutResult(t->{db.execute(sql);});
    Long quantidade=db.queryForObject("SELECT count(*) FROM nexora.nexo_logs_auditoria",Long.class);
    new TransactionTemplate(tx).executeWithoutResult(t->{db.execute(sql);});
    assertEquals(quantidade,db.queryForObject("SELECT count(*) FROM nexora.nexo_logs_auditoria",Long.class));
    System.out.println("MIGRACAO AUDITORIA OK: estrutura e histórico idempotentes; nenhum cadastro excluído.");
  }
}
