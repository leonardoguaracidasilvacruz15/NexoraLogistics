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

@EnabledIfEnvironmentVariable(named="NEXORA_CENTRAL_REMETENTE_MIGRATION",matches="true")
@SpringBootTest(properties={"spring.jpa.hibernate.ddl-auto=none","spring.sql.init.mode=never"})
class NexoraCentralRemetenteMigrationIT {
  @Autowired JdbcTemplate db;
  @Autowired PlatformTransactionManager tx;
  @Test void atualizarRemetentesEValidarRestricaoRealSemCriarMensagensReais() throws Exception {
    assertEquals("nexora",db.queryForObject("select current_database()",String.class));
    String sql=new ClassPathResource("db/2026-11-25-central-remetente.sql").getContentAsString(StandardCharsets.UTF_8);
    new TransactionTemplate(tx).executeWithoutResult(t->{
      Long antes=db.queryForObject("SELECT count(*) FROM nexora.nexo_ticket_mensagens",Long.class);
      db.execute(sql);
      db.execute("CREATE TEMPORARY TABLE teste_remetente_central (LIKE nexora.nexo_ticket_mensagens INCLUDING ALL) ON COMMIT DROP");
      long id=-1;
      for(String remetente:java.util.List.of("CLIENTE","FINANCEIRO","CENTRAL"))
        db.update("INSERT INTO teste_remetente_central(id,ticket_id,chave,remetente,usuario_id,nome_remetente,mensagem,enviada_em) VALUES (?,0,?,?,0,'Teste isolado','Teste de restrição',CURRENT_TIMESTAMP)",id--,java.util.UUID.randomUUID().toString(),remetente);
      assertEquals(3L,db.queryForObject("SELECT count(*) FROM teste_remetente_central",Long.class));
      assertEquals(antes,db.queryForObject("SELECT count(*) FROM nexora.nexo_ticket_mensagens",Long.class));
    });
    // A rejected insert is isolated in its own transaction so it cannot roll back the migration.
    assertThrows(org.springframework.dao.DataIntegrityViolationException.class,()->new TransactionTemplate(tx).executeWithoutResult(t->{
      db.execute("CREATE TEMPORARY TABLE teste_remetente_invalido (LIKE nexora.nexo_ticket_mensagens INCLUDING ALL) ON COMMIT DROP");
      db.update("INSERT INTO teste_remetente_invalido(id,ticket_id,chave,remetente,usuario_id,nome_remetente,mensagem,enviada_em) VALUES (-1,0,?,'INVALIDO',0,'Teste','Teste',CURRENT_TIMESTAMP)",java.util.UUID.randomUUID().toString());
    }));
    System.out.println("CENTRAL aceita pela restrição real; remetente inválido rejeitado; nenhuma mensagem real criada ou excluída.");
  }
}
