package com.nexora.backend;

import static org.junit.jupiter.api.Assertions.*;
import com.nexora.backend.contratacao.*;
import com.nexora.backend.financeiro.estornos.EstornoService;
import com.nexora.backend.financeiro.lancamentos.LancamentoFinanceiroService;
import com.nexora.backend.financeiro.dto.FinanceiroRequest;
import com.nexora.backend.financeiro.service.FinanceiroService;
import com.nexora.backend.fluxoservico.EtapaServicoService;
import com.nexora.backend.infraestrutura.email.EmailService;
import java.math.BigDecimal;
import java.time.*;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.transaction.annotation.Transactional;

/** Validação opt-in, com contratação sintética e rollback de todas as linhas ao terminar. */
@EnabledIfEnvironmentVariable(named="NEXORA_FINANCEIRO_POSTGRES_TEST",matches="true")
@SpringBootTest(properties={"spring.jpa.hibernate.ddl-auto=none","spring.sql.init.mode=never"})
@Transactional
class FinanceiroPostgresRollbackIT {
  @Autowired JdbcTemplate db;
  @Autowired ContratacaoRepository contratacoes;
  @Autowired FinanceiroService financeiro;
  @Autowired EtapaServicoService etapas;
  @Autowired EstornoService estornos;
  @Autowired LancamentoFinanceiroService lancamentos;
  @Autowired jakarta.persistence.EntityManager em;
  @MockitoBean EmailService email;

  @Test void pagamentoEEstornoPersistemEReconciliamNoPostgres() {
    assertEquals("nexora",db.queryForObject("select current_database()",String.class));
    BigDecimal saldoAntes=lancamentos.balanco().relatorio().saldoCaixa();
    Long clienteId=db.queryForObject("select id from nexora.nexo_clientes order by id limit 1",Long.class);
    String clienteEmail=db.queryForObject("select u.email from nexora.nexo_usuarios_auth u join nexora.nexo_clientes c on c.usuario_id=u.id where c.id=?",String.class,clienteId);
    var c=new Contratacao();c.setClienteId(clienteId);
    c.setOrigemCep("25000000");c.setOrigemLogradouro("Teste rollback");c.setOrigemNumero("1");c.setOrigemBairro("Centro");c.setOrigemCidade("Caxias");c.setOrigemUf("RJ");
    c.setDestinoCep("20000000");c.setDestinoLogradouro("Teste rollback");c.setDestinoNumero("2");c.setDestinoBairro("Centro");c.setDestinoCidade("Rio");c.setDestinoUf("RJ");
    c.setTipoCarga("GERAL");c.setDescricaoCarga("Teste técnico descartado por rollback");c.setPesoTotal(BigDecimal.TEN);c.setQuantidadeVolumes(1);
    c.setDataDesejada(LocalDate.now().plusDays(1));c.setStatus("SOLICITADO");c.setCriadoEm(LocalDateTime.now());c.setAtualizadoEm(LocalDateTime.now());
    c=contratacoes.saveAndFlush(c);Long id=c.getId();etapas.criarEtapa(id,"SOLICITACAO");
    var r=new FinanceiroRequest();r.setContratacaoId(id);r.setDecisao("APROVAR");r.setValor(new BigDecimal("123.45"));financeiro.analisar(r);
    em.flush();em.clear();financeiro.liberarPagamento(id);em.flush();em.clear();
    financeiro.confirmarPagamentoSimulado(id,clienteId);em.flush();em.clear();
    assertEquals(0,saldoAntes.add(new BigDecimal("123.45")).compareTo(lancamentos.balanco().relatorio().saldoCaixa()));
    var e=estornos.solicitar(id,clienteEmail,new EstornoService.Solicitar("Teste técnico de devolução fictícia integral"));em.flush();em.clear();
    estornos.decidir(e.id(),"teste-rollback",null,true);em.flush();em.clear();
    estornos.decidir(e.id(),"teste-rollback",null,true);em.flush();em.clear();
    assertEquals(0,saldoAntes.compareTo(lancamentos.balanco().relatorio().saldoCaixa()));
    assertEquals(1,db.queryForObject("select count(*) from nexora.nexo_lancamentos_financeiros where chave=?",Integer.class,"pagamento:"+id));
    assertEquals(1,db.queryForObject("select count(*) from nexora.nexo_lancamentos_financeiros where chave=?",Integer.class,"estorno:"+e.id()));
    assertEquals("ESTORNO_CONFIRMADO",db.queryForObject("select estorno_status from nexora.nexo_contratar where id=?",String.class,id));
    assertNotNull(etapas.buscarEtapaAtiva(id,"ESTORNO_CONFIRMADO"));
  }
}
