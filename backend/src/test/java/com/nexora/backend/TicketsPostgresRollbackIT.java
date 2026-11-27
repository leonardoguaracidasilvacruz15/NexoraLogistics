package com.nexora.backend;
import static org.junit.jupiter.api.Assertions.*;
import com.nexora.backend.financeiro.tickets.TicketFinanceiroService;
import com.nexora.backend.infraestrutura.email.EmailService;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.transaction.annotation.Transactional;
@EnabledIfEnvironmentVariable(named="NEXORA_TICKETS_POSTGRES_TEST",matches="true")
@SpringBootTest(properties={"spring.jpa.hibernate.ddl-auto=none","spring.sql.init.mode=never"})
@Transactional
class TicketsPostgresRollbackIT {
  @Autowired TicketFinanceiroService tickets;
  @Autowired JdbcTemplate db;
  @Autowired jakarta.persistence.EntityManager em;
  @MockitoBean EmailService email;
  @Test void conversaPersisteNoPostgresSemDeixarDadosDeTeste(){
    String cliente=db.queryForObject("select u.email from nexora.nexo_usuarios_auth u join nexora.nexo_clientes c on c.usuario_id=u.id order by c.id limit 1",String.class);
    String financeiro=db.queryForObject("select u.email from nexora.nexo_usuarios_auth u join nexora.nexo_setores s on s.usuario_id=u.id where upper(trim(s.nome_setor))='FINANCEIRO' order by u.id limit 1",String.class);
    var r=new TicketFinanceiroService.Novo(null,null,null,"SUPORTE","Teste técnico com rollback","Mensagem sintética descartada ao terminar",UUID.randomUUID());
    var t=tickets.abrir(r,cliente,false);em.flush();em.clear();
    var m=new TicketFinanceiroService.Enviar("Resposta sintética descartada ao terminar",UUID.randomUUID());
    tickets.enviar(t.id(),m,financeiro,true);em.flush();em.clear();tickets.enviar(t.id(),m,financeiro,true);em.flush();em.clear();
    var conversa=tickets.consultar(t.id(),cliente,false);assertEquals(2,conversa.mensagens().size());assertEquals("AGUARDANDO_CLIENTE",conversa.status());
    assertEquals(2,db.queryForObject("select count(*) from nexora.nexo_ticket_mensagens where ticket_id=?",Integer.class,t.id()));
    tickets.status(t.id(),new TicketFinanceiroService.Status("CONCLUIDO"),financeiro);em.flush();em.clear();
    assertEquals("CONCLUIDO",tickets.consultar(t.id(),cliente,false).status());
  }
}
