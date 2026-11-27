package com.nexora.backend;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.nexora.backend.autenticacao.model.UsuarioAuth;
import com.nexora.backend.autenticacao.repository.UsuarioAuthRepository;
import com.nexora.backend.infraestrutura.email.EmailService;
import com.nexora.backend.autenticacao.service.JwtService;
import java.util.*;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.web.FilterChainProxy;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

/** Opt-in smoke checks against the configured PostgreSQL. Every connection is read-only. */
@EnabledIfEnvironmentVariable(named="NEXORA_POSTGRES_SMOKE", matches="true")
@SpringBootTest(properties={
  "spring.jpa.hibernate.ddl-auto=none", "spring.sql.init.mode=never",
  "spring.datasource.hikari.connection-init-sql=SET default_transaction_read_only=on",
  "spring.jpa.show-sql=false", "spring.jpa.properties.hibernate.format_sql=false"
})
class NexoraPostgresReadOnlyIT {
  @Autowired WebApplicationContext context;
  @Autowired FilterChainProxy chain;
  @Autowired JdbcTemplate db;
  @Autowired UsuarioAuthRepository usuarios;
  @Autowired JwtService jwt;
  @MockitoBean EmailService email;
  MockMvc mvc;

  @BeforeEach void setup() {
    mvc=MockMvcBuilders.webAppContextSetup(context).addFilters(chain).build();
    assertEquals("on",db.queryForObject("SHOW default_transaction_read_only",String.class));
    assertEquals("nexora",db.queryForObject("SELECT current_database()",String.class));
  }

  UsuarioAuth conta(String perfil) {
    String sql=Set.of("CENTRAL","FINANCEIRO","OPERACIONAL").contains(perfil)
      ? "SELECT u.email FROM nexora.nexo_usuarios_auth u JOIN nexora.nexo_setores s ON s.usuario_id=u.id WHERE u.ativo=true AND u.bloqueado=false AND upper(trim(s.nome_setor))=? ORDER BY u.id LIMIT 1"
      : "SELECT email FROM nexora.nexo_usuarios_auth WHERE ativo=true AND bloqueado=false AND tipo_usuario=? ORDER BY id LIMIT 1";
    String email=db.queryForObject(sql,String.class,perfil);
    return usuarios.findByEmail(email).orElseThrow();
  }

  @ParameterizedTest
  @ValueSource(strings={"CLIENTE","MOTORISTA","CENTRAL","FINANCEIRO","OPERACIONAL","ADM"})
  void perfilEConsultasReais(String perfil) throws Exception {
    String token="Bearer "+jwt.gerarToken(conta(perfil));
    var identity=mvc.perform(get("/api/perfil").header("Authorization",token))
      .andExpect(status().isOk()).andExpect(jsonPath("$.nome").isString());
    if(Set.of("CENTRAL","FINANCEIRO","OPERACIONAL").contains(perfil))
      identity.andExpect(jsonPath("$.setor").value(perfil));
    else identity.andExpect(jsonPath("$.tipoUsuario").value(perfil));
    List<String> paths=switch(perfil) {
      case "CLIENTE" -> List.of("/cliente/contratacoes","/cliente/pedidos","/cliente/atendimentos");
      case "MOTORISTA" -> List.of("/motorista/servicos/disponiveis","/motorista/servicos/aceitos","/motorista/viagens","/motorista/atendimentos");
      case "CENTRAL" -> List.of("/central/clientes/atendimentos","/central/motoristas/atendimentos","/central/ocorrencias","/central/oficios","/central/oficios/recebidos");
      case "FINANCEIRO" -> List.of("/financeiro/clientes","/financeiro/motoristas","/financeiro/contratacoes","/financeiro/oficios","/financeiro/oficios/recebidos");
      case "OPERACIONAL" -> List.of("/operacional/motoristas","/operacional/servicos","/operacional/monitoramento","/operacional/reboques","/operacional/ocorrencias","/operacional/oficios","/operacional/oficios/recebidos");
      default -> List.of("/adm/candidatos","/adm/colaboradores","/adm/setores","/adm/auditoria","/adm/oficios","/adm/oficios/recebidos");
    };
    for(String path:paths) {
      var response=mvc.perform(get("/api"+path).header("Authorization",token)).andReturn().getResponse();
      assertEquals(200,response.getStatus(),"Falha em "+perfil+" "+path);
      assertTrue(response.getContentAsString().stripLeading().startsWith("["),"Lista esperada em "+path);
    }
    if(perfil.equals("ADM"))
      mvc.perform(get("/api/adm/indicadores").header("Authorization",token)).andExpect(status().isOk()).andExpect(jsonPath("$.totalClientes").isNumber());
  }

  @Test void corsEAutorizacao() throws Exception {
    mvc.perform(options("/api/perfil").header("Origin","http://localhost:3000").header("Access-Control-Request-Method","GET").header("Access-Control-Request-Headers","authorization"))
      .andExpect(status().isOk()).andExpect(header().string("Access-Control-Allow-Origin","http://localhost:3000"));
    mvc.perform(get("/api/perfil")).andExpect(status().isUnauthorized());
    mvc.perform(get("/api/financeiro/clientes").header("Authorization","Bearer "+jwt.gerarToken(conta("CENTRAL"))))
      .andExpect(status().isForbidden());
  }

  @Test
  void centralEAdminConsultamDadosReaisSemAlterarBanco() throws Exception {
    perfilEConsultasReais("CENTRAL");
    perfilEConsultasReais("ADM");
    String token="Bearer "+jwt.gerarToken(conta("ADM"));
    mvc.perform(get("/api/financeiro/balanco-patrimonial").header("Authorization",token))
      .andExpect(status().isOk()).andExpect(jsonPath("$.relatorio.saldoCaixa").isNumber());
    mvc.perform(get("/api/operacional/servicos").header("Authorization",token)).andExpect(status().isOk());
  }

  @Test void estruturaDeVinculosEConsultasDosSetores() throws Exception {
    for (String perfil:List.of("CENTRAL","FINANCEIRO","OPERACIONAL","ADM")) perfilEConsultasReais(perfil);
    String token="Bearer "+jwt.gerarToken(conta("FINANCEIRO"));
    for(String path:List.of("/financeiro/painel","/financeiro/fluxo-caixa?mes=11&ano=2026","/financeiro/balanco-patrimonial","/financeiro/tickets","/financeiro/estornos")) {
      mvc.perform(get("/api"+path).header("Authorization",token)).andExpect(status().isOk());
    }
    db.queryForList("""
      SELECT tc.table_name, kcu.column_name, ccu.table_name AS referenced_table, ccu.column_name AS referenced_column
      FROM information_schema.table_constraints tc
      JOIN information_schema.key_column_usage kcu ON tc.constraint_name=kcu.constraint_name AND tc.constraint_schema=kcu.constraint_schema
      JOIN information_schema.constraint_column_usage ccu ON tc.constraint_name=ccu.constraint_name AND tc.constraint_schema=ccu.constraint_schema
      WHERE tc.constraint_type='FOREIGN KEY' AND tc.table_schema='nexora'
      ORDER BY tc.table_name,kcu.column_name
      """).forEach(row->System.out.println("VINCULO "+row));
    db.queryForList("""
      SELECT table_name,column_name,data_type FROM information_schema.columns
      WHERE table_schema='nexora' AND (column_name LIKE '%usuario%' OR column_name IN ('email','criado_por','atendimento_id','ticket_id'))
      ORDER BY table_name,column_name
      """).forEach(row->System.out.println("COLUNA "+row));
  }
  @Test void restricoesDoEncaminhamentoFinanceiro() {
    db.queryForList("SELECT c.relname AS tabela, p.conname AS nome, pg_get_constraintdef(p.oid) AS regra FROM pg_constraint p JOIN pg_class c ON c.oid=p.conrelid JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='nexora' AND c.relname IN ('nexo_tickets_financeiros','nexo_ticket_mensagens','nexo_atendimento_eventos','nexo_logs_auditoria') ORDER BY c.relname,p.conname").forEach(r->System.out.println("RESTRICAO "+r));
  }  @Test void diagnosticoPagamentoClienteSemAlterarPedidos() {
    db.queryForList("SELECT id,status,valor,pagamento_confirmado_em FROM nexora.nexo_contratar WHERE upper(tipo_carga)='PERECIVEL' AND peso_total=1000 AND quantidade_volumes=10 ORDER BY id DESC").forEach(r->System.out.println("PAGAMENTO_DIAGNOSTICO "+r));
  }
  @Test void diagnosticoReembolsoAtendimentoSemAlterarBanco() throws Exception {
    db.queryForList("SELECT a.id,a.status,a.tipo,t.id ticket_id,t.estorno_id,t.contratacao_id FROM nexora.nexo_atendimentos a LEFT JOIN nexora.nexo_tickets_financeiros t ON t.atendimento_id=a.id WHERE a.id=9").forEach(r->System.out.println("REEMBOLSO_ATENDIMENTO "+r));
    db.queryForList("SELECT e.id,e.contratacao_id,e.status,e.solicitado_em,e.decidido_em FROM nexora.nexo_estornos e JOIN nexora.nexo_clientes c ON c.id=e.cliente_id JOIN nexora.nexo_atendimentos a ON a.usuario_id=c.usuario_id WHERE a.id=9").forEach(r->System.out.println("REEMBOLSO_FINANCEIRO "+r));
  }

  @Test void reboquesEGpsConsultamEstruturaRealSemGravar() throws Exception {
    String motorista="Bearer "+jwt.gerarToken(conta("MOTORISTA"));
    mvc.perform(get("/api/motorista/reboques").header("Authorization",motorista)).andExpect(status().isOk()).andExpect(jsonPath("$.habilitado").isBoolean()).andExpect(jsonPath("$.disponiveis").isArray()).andExpect(jsonPath("$.meus").isArray());
    String op="Bearer "+jwt.gerarToken(conta("OPERACIONAL"));
    for(String path:List.of("/api/operacional/chamados-reboque","/api/operacional/reboques/monitoramento","/api/operacional/monitoramento","/api/operacional/motoristas"))mvc.perform(get(path).header("Authorization",op)).andExpect(status().isOk());
    System.out.println("Consultas reais de reboque, GPS e habilitação responderam sem alterar registros.");
  }

  @Test void painelDeSolicitacoesDeReboqueConsultaSemCriarChamados() throws Exception {
    long antes=db.queryForObject("SELECT count(*) FROM nexora.nexo_chamados_reboque",Long.class);
    mvc.perform(get("/api/operacional/solicitacoes-reboque").header("Authorization","Bearer "+jwt.gerarToken(conta("OPERACIONAL"))))
      .andExpect(status().isOk());
    assertEquals(antes,db.queryForObject("SELECT count(*) FROM nexora.nexo_chamados_reboque",Long.class));
    db.queryForList("SELECT a.id,a.status,c.id AS chamado_id,c.status AS chamado_status FROM nexora.nexo_atendimentos a JOIN nexora.nexo_atendimento_eventos e ON e.atendimento_id=a.id AND e.acao='ORIGEM_CENTRAL' JOIN nexora.nexo_atendimentos f ON CAST(f.id AS varchar)=e.mensagem LEFT JOIN nexora.nexo_chamados_reboque c ON c.ocorrencia_id=a.id WHERE f.tipo='REBOQUE'").forEach(r->System.out.println("SOLICITACAO_REBOQUE "+r));
  }

  @Test void auditoriaRealConsultaSomenteSetores() throws Exception {
    String token="Bearer "+jwt.gerarToken(conta("ADM"));
    Long esperado=db.queryForObject("SELECT count(*) FROM nexora.nexo_logs_auditoria WHERE upper(trim(setor)) IN ('CENTRAL','FINANCEIRO','OPERACIONAL')",Long.class);
    mvc.perform(get("/api/adm/auditoria/total").header("Authorization",token)).andExpect(status().isOk()).andExpect(content().string(String.valueOf(esperado)));
    var consulta=mvc.perform(get("/api/adm/auditoria").header("Authorization",token)).andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
    var itens=new tools.jackson.databind.ObjectMapper().readTree(consulta);
    for(var item:itens){assertTrue(Set.of("CENTRAL","FINANCEIRO","OPERACIONAL").contains(item.get("setor").asText().trim().toUpperCase()));assertFalse(item.get("dataHora").isNull());}
    for(String setor:List.of("CENTRAL","FINANCEIRO","OPERACIONAL")){
      Long total=db.queryForObject("SELECT count(*) FROM nexora.nexo_logs_auditoria WHERE upper(trim(setor))=?",Long.class,setor);
      mvc.perform(get("/api/adm/auditoria/total").param("setor",setor).header("Authorization",token)).andExpect(status().isOk()).andExpect(content().string(String.valueOf(total)));
    }
  }
}
