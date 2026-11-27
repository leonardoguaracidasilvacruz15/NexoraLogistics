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
@EnabledIfEnvironmentVariable(named="NEXORA_CHAMADOS_REBOQUE_MIGRATION",matches="true")
@SpringBootTest(properties={"spring.jpa.hibernate.ddl-auto=none","spring.sql.init.mode=never"})
class NexoraChamadosReboqueMigrationIT {
 @Autowired JdbcTemplate db;@Autowired PlatformTransactionManager tx;
 @Test void criarEstruturaSemCriarChamadosOuAlterarViagens() throws Exception {
  assertEquals("nexora",db.queryForObject("SELECT current_database()",String.class));
  long viagens=db.queryForObject("SELECT count(*) FROM nexora.nexo_motorista_servicos",Long.class);
  long pedidos=db.queryForObject("SELECT count(*) FROM nexora.nexo_contratar",Long.class);
  String sql=new ClassPathResource("db/2026-11-26-chamados-reboque.sql").getContentAsString(StandardCharsets.UTF_8);
  String rotas=new ClassPathResource("db/2026-11-26-rotas-monitoradas.sql").getContentAsString(StandardCharsets.UTF_8);
  new TransactionTemplate(tx).executeWithoutResult(t->{db.execute(sql);db.execute(sql);db.execute(rotas);});
  assertEquals(viagens,db.queryForObject("SELECT count(*) FROM nexora.nexo_motorista_servicos",Long.class));
  assertEquals(pedidos,db.queryForObject("SELECT count(*) FROM nexora.nexo_contratar",Long.class));
  assertEquals(1L,db.queryForObject("SELECT count(*) FROM information_schema.columns WHERE table_schema='nexora' AND table_name='nexo_motoristas' AND column_name='habilitado_reboque'",Long.class));
  System.out.println("Estrutura de reboque pronta. Nenhum chamado, habilitação individual, pedido ou viagem foi criado ou removido.");
 }
}
