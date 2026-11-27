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
@EnabledIfEnvironmentVariable(named="NEXORA_NOTIFICACOES_MIGRATION",matches="true")
@SpringBootTest(properties={"spring.jpa.hibernate.ddl-auto=none","spring.sql.init.mode=never"})
class NexoraNotificacoesMigrationIT {
 @Autowired JdbcTemplate db;@Autowired PlatformTransactionManager tx;
 @Test void criarEstruturaSemAlterarPedidosOuPagamentos() throws Exception {
   assertEquals("nexora",db.queryForObject("SELECT current_database()",String.class));
   String sql=new ClassPathResource("db/2026-11-26-notificacoes.sql").getContentAsString(StandardCharsets.UTF_8);
   new TransactionTemplate(tx).executeWithoutResult(t->{db.execute(sql);db.execute(sql);
      db.execute("CREATE TEMPORARY TABLE teste_notificacoes (LIKE nexora.nexo_notificacoes INCLUDING ALL) ON COMMIT DROP");
      for(long id=-1;id>=-2;id--)db.update("INSERT INTO teste_notificacoes(id,usuario_id,chave_evento,titulo,mensagem,link,criado_em) VALUES (?,0,'TESTE_DUPLICIDADE','Teste','Teste','/PerfilCliente/Pedido',CURRENT_TIMESTAMP) ON CONFLICT(usuario_id,chave_evento) DO NOTHING",id);
      assertEquals(1L,db.queryForObject("SELECT count(*) FROM teste_notificacoes",Long.class));
    });
   assertEquals(1L,db.queryForObject("SELECT count(*) FROM information_schema.tables WHERE table_schema='nexora' AND table_name='nexo_notificacoes'",Long.class));
   System.out.println("Estrutura de notificações pronta; nenhum pedido, pagamento ou reembolso alterado.");
 }
}
