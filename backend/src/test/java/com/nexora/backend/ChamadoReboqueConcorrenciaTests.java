package com.nexora.backend;
import static org.junit.jupiter.api.Assertions.*;
import com.nexora.backend.autenticacao.model.UsuarioAuth;
import com.nexora.backend.autenticacao.repository.UsuarioAuthRepository;
import com.nexora.backend.motorista.cadastro.*;
import com.nexora.backend.atendimento.*;
import com.nexora.backend.central.service.CentralOcorrenciasService;
import com.nexora.backend.reboque.*;
import java.util.*;
import java.util.concurrent.*;
import java.time.LocalDateTime;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.transaction.*;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.server.ResponseStatusException;
@SpringBootTest(properties="spring.datasource.url=jdbc:h2:mem:reboque_concorrencia;MODE=PostgreSQL;DB_CLOSE_DELAY=-1;INIT=CREATE SCHEMA IF NOT EXISTS nexora")
@ActiveProfiles("test") @DirtiesContext
class ChamadoReboqueConcorrenciaTests {
 @MockitoBean com.nexora.backend.infraestrutura.email.EmailService email;
 @Autowired UsuarioAuthRepository usuarios;@Autowired CadastroMotoristaRepository motoristas;
 @Autowired AtendimentoRepository atendimentos;@Autowired CentralOcorrenciasService central;
 @Autowired ChamadoReboqueService chamados;@Autowired PlatformTransactionManager tx;
 private UsuarioAuth conta(String nome,String tipo){var u=new UsuarioAuth();u.setNome(nome);u.setEmail(nome+"@race.invalid");u.setTipoUsuario(tipo);u.setAtivo(true);u.setBloqueado(false);u.setSenhaHash("teste");u.setTentativasLogin(0);return usuarios.save(u);}
 private UsuarioAuth motorista(String nome,String cpf){var u=conta(nome,"MOTORISTA");var m=new Motorista();m.setUsuarioId(u.getId());m.setCpf(cpf);m.setCnh(cpf);m.setTelefone("21999999999");m.setHabilitadoReboque(true);motoristas.save(m);return u;}
 @Test void doisMotoristasAceitandoAoMesmoTempoProduzemUmUnicoResponsavel() throws Exception {
  var dados=new TransactionTemplate(tx).execute(t->{
   var setor=conta("central","SETOR");var cadastro=new com.nexora.backend.setores.Setor();cadastro.setUsuarioId(setor.getId());cadastro.setNomeSetor("CENTRAL");
   // The forwarding service validates the sector through its persisted registration.
   org.springframework.test.util.ReflectionTestUtils.getField(central,"autenticado");
   return setor;
  });
  // Register sector via its repository in a dedicated transaction before dispatching workers.
  var id=new TransactionTemplate(tx).execute(t->{
   setores.save(newSetor(dados.getId()));
   var solicitante=motorista("solicitante","10020030040");motorista("socorro1","20030040050");motorista("socorro2","30040050060");
   var a=new Atendimento();a.setUsuarioId(solicitante.getId());a.setTipo("REBOQUE");a.setAssunto("Pane");a.setDescricao("Preciso de reboque no local");a.setStatus("EM_ANDAMENTO");a.setCriadoEm(LocalDateTime.now());a.setAtualizadoEm(LocalDateTime.now());a=atendimentos.save(a);
   central.encaminhar(a.getId(),true,dados.getEmail());
   var op=atendimentos.findAll().stream().filter(x->"OCORRENCIA_OPERACIONAL".equals(x.getTipo())).findFirst().orElseThrow();
   return chamados.publicar(op.getId(),dados.getEmail()).id();
  });
  var pronto=new CountDownLatch(2);var largada=new CountDownLatch(1);var pool=Executors.newFixedThreadPool(2);
  try{
   List<Future<Integer>> resultados=new ArrayList<>();
   for(String nome:List.of("socorro1","socorro2"))resultados.add(pool.submit(()->{pronto.countDown();if(!largada.await(5,TimeUnit.SECONDS))throw new IllegalStateException("Sem largada");try{chamados.aceitar(id,nome+"@race.invalid");return 200;}catch(ResponseStatusException e){return e.getStatusCode().value();}}));
   assertTrue(pronto.await(5,TimeUnit.SECONDS));largada.countDown();
   var status=new ArrayList<Integer>();for(var r:resultados)status.add(r.get(20,TimeUnit.SECONDS));Collections.sort(status);assertEquals(List.of(200,409),status);
   long responsaveis=chamados.caixa("socorro1@race.invalid").meus().size()+chamados.caixa("socorro2@race.invalid").meus().size();assertEquals(1L,responsaveis);
  }finally{pool.shutdownNow();}
 }
 @Autowired com.nexora.backend.setores.SetorRepository setores;
 private com.nexora.backend.setores.Setor newSetor(Long id){var s=new com.nexora.backend.setores.Setor();s.setUsuarioId(id);s.setNomeSetor("CENTRAL");return s;}
}
