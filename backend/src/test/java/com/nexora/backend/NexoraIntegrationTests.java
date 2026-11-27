package com.nexora.backend;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.nexora.backend.setores.Setor;
import com.nexora.backend.setores.SetorRepository;
import com.nexora.backend.atendimento.*;
import com.nexora.backend.cliente.cadastro.Cliente;
import com.nexora.backend.cliente.cadastro.ClienteRepository;
import com.nexora.backend.motorista.cadastro.CadastroMotoristaRepository;
import com.nexora.backend.motorista.cadastro.Motorista;
import com.nexora.backend.central.dto.*;
import com.nexora.backend.central.service.*;
import com.nexora.backend.compartilhado.atendimento.*;
import com.nexora.backend.compartilhado.oficio.*;
import com.nexora.backend.contratacao.*;
import com.nexora.backend.financeiro.dto.*;
import com.nexora.backend.financeiro.service.*;
import com.nexora.backend.autenticacao.model.UsuarioAuth;
import com.nexora.backend.motorista.servicos.ServicosRepository;
import com.nexora.backend.motorista.servicos.ServicosRequest;
import com.nexora.backend.motorista.servicos.ServicosService;
import com.nexora.backend.rastreamento.*;
import com.nexora.backend.autenticacao.repository.UsuarioAuthRepository;
import com.nexora.backend.autenticacao.service.CodigoVerificacaoService;
import com.nexora.backend.infraestrutura.email.EmailService;
import com.nexora.backend.autenticacao.service.JwtService;
import com.nexora.backend.autenticacao.service.PinSegurancaService;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;
import org.junit.jupiter.api.*;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.web.FilterChainProxy;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.*;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.WebApplicationContext;

@SpringBootTest
@ActiveProfiles("test")
@org.springframework.test.context.jdbc.Sql("/schema-compatibilidade.sql")
@Transactional
class NexoraIntegrationTests {
  @org.springframework.beans.factory.annotation.Autowired org.springframework.jdbc.core.JdbcTemplate db;
  @Autowired jakarta.persistence.EntityManager entityManager;
  @Autowired WebApplicationContext context;
  @Autowired FilterChainProxy chain;
  MockMvc mvc;
  @Autowired UsuarioAuthRepository usuarios;
  @Autowired SetorRepository setores;
  @Autowired JwtService jwt;
  @Autowired PinSegurancaService pins;
  @Autowired CodigoVerificacaoService codigos;
  @Autowired ClienteRepository clientes;
  @Autowired CadastroMotoristaRepository motoristas;
  @Autowired AtendimentoRepository atendimentos;
  @Autowired AtendimentoEventoRepository eventos;
  @Autowired OficioRepository oficios;
  @Autowired CentralClienteService centralClientes;
  @Autowired CentralMotoristaService centralMotoristas;
  @Autowired CentralOcorrenciasService ocorrencias;
  @Autowired FinanceiroService financeiro;
  @Autowired ContratacaoRepository contratacoes;
  @Autowired ServicosRepository servicos;
  @Autowired ServicosService motoristaServicos;
  @Autowired RastreamentoService tracking;
  @Autowired com.nexora.backend.fluxoservico.EtapaServicoService etapas;
  @MockitoBean EmailService email;
  @MockitoBean com.nexora.backend.rastreamento.GeocodificacaoEnderecoService geocodificador;
  @MockitoBean com.nexora.backend.administrativo.candidatos.CandidatoArquivoService arquivosCandidatos;
  Map<String, UsuarioAuth> users;

  @BeforeEach
  void setup() {
    mvc = MockMvcBuilders.webAppContextSetup(context).addFilters(chain).build();
    users = new HashMap<>();
    for (String perfil :
        List.of("CENTRAL", "FINANCEIRO", "OPERACIONAL", "CLIENTE", "MOTORISTA", "ADM"))
      users.put(perfil, criar(perfil));
  }

  UsuarioAuth criar(String perfil) {
    var u = new UsuarioAuth();
    u.setNome(perfil);
    u.setEmail(perfil.toLowerCase() + "@test.invalid");
    u.setTipoUsuario(
        Set.of("CENTRAL", "FINANCEIRO", "OPERACIONAL").contains(perfil) ? "SETOR" : perfil);
    u.setAtivo(true);
    u.setBloqueado(false);
    u.setSenhaHash(
        new org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder(4)
            .encode("Senha123!"));
    u.setTentativasLogin(0);
    u = usuarios.save(u);
    if ("SETOR".equals(u.getTipoUsuario())) {
      var s = new Setor();
      s.setUsuarioId(u.getId());
      s.setNomeSetor(perfil);
      setores.save(s);
    }
    if ("CLIENTE".equals(perfil)) {
      var c = new Cliente();
      c.setUsuarioId(u.getId());
      c.setCpf("12345678901");
      c.setTelefone("21999999999");
      clientes.save(c);
    }
    if ("MOTORISTA".equals(perfil)) {
      var m = new Motorista();
      m.setUsuarioId(u.getId());
      m.setCpf("98765432100");
      m.setTelefone("21988888888");
      m.setCnh("123456");
      motoristas.save(m);
    }
    return u;
  }

  String token(String perfil) {
    return "Bearer " + jwt.gerarToken(users.get(perfil));
  }

  Atendimento atendimento(String perfil, String tipo) {
    var a = new Atendimento();
    a.setUsuarioId(users.get(perfil).getId());
    a.setTipo(tipo);
    a.setAssunto("Teste");
    a.setDescricao("Descrição original");
    a.setStatus("EM_ANDAMENTO");
    a.setCriadoEm(LocalDateTime.now());
    a.setAtualizadoEm(LocalDateTime.now());
    return atendimentos.save(a);
  }

  @ParameterizedTest
  @CsvSource({
    "CENTRAL,central,200",
    "CENTRAL,financeiro,403",
    "CENTRAL,operacional,403",
    "FINANCEIRO,central,403",
    "FINANCEIRO,financeiro,200",
    "FINANCEIRO,operacional,403",
    "OPERACIONAL,central,403",
    "OPERACIONAL,financeiro,403",
    "OPERACIONAL,operacional,200",
    "CLIENTE,central,403",
    "CLIENTE,financeiro,403",
    "CLIENTE,operacional,403",
    "MOTORISTA,central,403",
    "MOTORISTA,financeiro,403",
    "MOTORISTA,operacional,403",
    "ADM,central,200",
    "ADM,financeiro,200",
    "ADM,operacional,200"
  })
  void isolamentoSetores(String perfil, String setor, int status) throws Exception {
    String rota =
        switch (setor) {
          case "central" -> "/api/central/clientes/atendimentos";
          case "financeiro" -> "/api/financeiro/clientes";
          default -> "/api/operacional/servicos";
        };
    mvc.perform(get(rota).header("Authorization", token(perfil))).andExpect(status().is(status));
  }

  @Test
  void anonimoRecebe401() throws Exception {
    mvc.perform(get("/api/central/ocorrencias")).andExpect(status().isUnauthorized());
  }

  @Test
  void tokenInvalidoRecebe401() throws Exception {
    mvc.perform(get("/api/perfil").header("Authorization", "Bearer invalido"))
        .andExpect(status().isUnauthorized());
  }

  @Test
  void bloqueioRevogaTokenExistente() throws Exception {
    String t = token("CENTRAL");
    users.get("CENTRAL").setBloqueado(true);
    usuarios.saveAndFlush(users.get("CENTRAL"));
    mvc.perform(get("/api/perfil").header("Authorization", t)).andExpect(status().isUnauthorized());
  }

  @Test
  void loginValidaEntrada() throws Exception {
    mvc.perform(post("/api/login").contentType("application/json").content("{}"))
        .andExpect(status().isBadRequest());
    verifyNoInteractions(email);
  }

  @Test
  void loginInformaSetorRealSemEmitirJwt() throws Exception {
    mvc.perform(
            post("/api/login")
                .contentType("application/json")
                .content("{\"email\":\"central@test.invalid\",\"senha\":\"Senha123!\"}"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.setor").value("CENTRAL"))
        .andExpect(jsonPath("$.token").doesNotExist());
    verify(email).enviarCodigoVerificacao(eq("central@test.invalid"), anyString());
  }

  @ParameterizedTest
  @CsvSource({"CENTRAL", "FINANCEIRO", "OPERACIONAL"})
  void pinECodigoRetornamSetorCorreto(String perfil) throws Exception {
    var u = users.get(perfil);
    String pin = pins.gerarPin(u.getId(), "SETOR"), codigo = codigos.gerarCodigo(u.getId());
    mvc.perform(
            post("/api/verificacao/setor")
                .contentType("application/json")
                .content(
                    "{\"email\":\""
                        + u.getEmail()
                        + "\",\"pin\":\""
                        + pin
                        + "\",\"codigo\":\""
                        + codigo
                        + "\"}"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.setor").value(perfil))
        .andExpect(jsonPath("$.token").isString());
    assertFalse(codigos.validarEConsumirCodigo(u.getId(), codigo));
  }

  @Test
  void setoresAmbiguosSaoNegados() throws Exception {
    var extra = new Setor();
    extra.setUsuarioId(users.get("CENTRAL").getId());
    extra.setNomeSetor("FINANCEIRO");
    setores.saveAndFlush(extra);
    mvc.perform(get("/api/central/ocorrencias").header("Authorization", token("CENTRAL")))
        .andExpect(status().isForbidden());
  }

  @Test
  void setoresComEspacosSaoNormalizados() throws Exception {
    var s = setores.findAllByUsuarioId(users.get("CENTRAL").getId()).get(0);
    s.setNomeSetor(" central ");
    setores.saveAndFlush(s);
    mvc.perform(get("/api/central/ocorrencias").header("Authorization", token("CENTRAL")))
        .andExpect(status().isOk());
  }

  @Test
  void consultaInternaDeTrackingNaoPermiteCliente() throws Exception {
    mvc.perform(
            get("/api/rastreamento/interno/motorista/1").header("Authorization", token("CLIENTE")))
        .andExpect(status().isForbidden());
  }

  @Test
  void centralRespondeSomenteClienteEDevolveRespostaAoRemetente() throws Exception {
    var a = atendimento("CLIENTE", "DUVIDA");
    var m = atendimento("MOTORISTA", "OUTROS");
    centralClientes.responder(
        a.getId(),
        new CentralClienteRespostaRequest("Resposta persistida"),
        users.get("CENTRAL").getEmail());
    assertEquals("RESPONDIDO", atendimentos.findById(a.getId()).orElseThrow().getStatus());
    assertEquals(1, eventos.findByAtendimentoIdOrderByCriadoEmAscIdAsc(a.getId()).size());
    mvc.perform(get("/api/cliente/atendimentos").header("Authorization", token("CLIENTE")))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$[0].respostaCentral").value("Resposta persistida"));
    assertThrows(
        org.springframework.web.server.ResponseStatusException.class,
        () -> centralClientes.buscar(m.getId()));
  }

  @Test
  void mensagensDeMotoristaIncluemSolicitacoesOriginaisSemCopiasInternas() {
    var comum=atendimento("MOTORISTA","OUTROS");var acidente=atendimento("MOTORISTA","ACIDENTE");
    atendimento("MOTORISTA","OCORRENCIA_OPERACIONAL");
    assertEquals(2,centralMotoristas.listar().size());
    assertEquals(acidente.getId(),centralMotoristas.buscar(acidente.getId()).id());
    assertEquals(comum.getId(),centralMotoristas.buscar(comum.getId()).id());
    assertEquals(acidente.getId(),ocorrencias.listar().get(0).id());
  }

  @Test
  void ocorrenciaEncaminhadaPersisteHistoricoEAtendimentoOperacional() {
    var a = atendimento("MOTORISTA", "ACIDENTE");
    var r = ocorrencias.encaminhar(a.getId(), false, users.get("CENTRAL").getEmail());
    assertTrue(r.encaminhadaOperacional());
    assertEquals(1, r.historico().size());
    assertTrue(
        atendimentos.findAll().stream()
            .anyMatch(x -> "OCORRENCIA_OPERACIONAL".equals(x.getTipo())));
    var repetida=ocorrencias.encaminhar(a.getId(),false,users.get("CENTRAL").getEmail());
    assertEquals(r.historico().size(),repetida.historico().size());
    assertEquals(1L,atendimentos.findAll().stream().filter(x->"OCORRENCIA_OPERACIONAL".equals(x.getTipo())).count());
  }

  @Test
  void ocorrenciaAtualizaStatusComHistorico() {
    var a = atendimento("MOTORISTA", "REBOQUE");
    var r =
        ocorrencias.status(
            a.getId(),
            new CentralOcorrenciaRequest.Status("RESOLVIDO"),
            users.get("CENTRAL").getEmail());
    assertEquals("RESOLVIDO", r.status());
    assertEquals("STATUS", r.historico().get(0).atualizacao());
  }

  @Test
  void oficioComAnexoPersisteEIsolaDestinatario() throws Exception {
    var dados =
        new MockMultipartFile(
            "dados",
            "dados.json",
            "application/json",
            "{\"destinatario\":\"FINANCEIRO\",\"assunto\":\"Pagamento\",\"descricao\":\"Conferir contratação\"}"
                .getBytes(java.nio.charset.StandardCharsets.UTF_8));
    var anexo =
        new MockMultipartFile(
            "arquivo", "documento.pdf", "application/pdf", "%PDF-test".getBytes());
    mvc.perform(
            multipart("/api/central/oficios")
                .file(dados)
                .file(anexo)
                .header("Authorization", token("CENTRAL")))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.temAnexo").value(true));
    mvc.perform(get("/api/notificacoes").header("Authorization",token("FINANCEIRO"))).andExpect(status().isOk()).andExpect(jsonPath("$.naoLidas").value(1));
    Long id = oficios.findAll().get(0).getId();
    mvc.perform(get("/api/operacional/oficios/" + id).header("Authorization", token("OPERACIONAL")))
        .andExpect(status().isNotFound());
    mvc.perform(get("/api/financeiro/oficios/" + id).header("Authorization", token("FINANCEIRO")))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.status").value("VISUALIZADO"));
    mvc.perform(
            get("/api/financeiro/oficios/" + id + "/arquivo")
                .header("Authorization", token("FINANCEIRO")))
        .andExpect(status().isOk())
        .andExpect(content().bytes("%PDF-test".getBytes()));
  }

  @Test
  void oficioRejeitaAnexoExecutavel() throws Exception {
    var dados =
        new MockMultipartFile(
            "dados",
            "dados.json",
            "application/json",
            "{\"destinatario\":\"FINANCEIRO\",\"assunto\":\"Teste\",\"descricao\":\"Teste\"}"
                .getBytes());
    mvc.perform(
            multipart("/api/central/oficios")
                .file(dados)
                .file(
                    new MockMultipartFile(
                        "arquivo", "teste.exe", "application/octet-stream", new byte[] {1}))
                .header("Authorization", token("CENTRAL")))
        .andExpect(status().isBadRequest());
    assertEquals(0, oficios.count());
  }

  @Test
  void comunicacaoLegadaEncaminhaAoServiceDoSetor() throws Exception {
    mvc.perform(
            post("/api/setor/comunicacoes")
                .header("Authorization", token("FINANCEIRO"))
                .contentType("application/json")
                .content(
                    "{\"setorDestino\":\"CENTRAL\",\"assunto\":\"Teste\",\"mensagem\":\"Conferir\"}"))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.setorOrigem").value("FINANCEIRO"));
    mvc.perform(
            get("/api/central/comunicacoes/recebidas").header("Authorization", token("CENTRAL")))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$[0].setorOrigem").value("FINANCEIRO"));
  }

  @ParameterizedTest
  @org.junit.jupiter.params.provider.ValueSource(booleans = {false, true})
  void financeiroAteRastreamentoPreservaFluxoCompleto(boolean simulado) throws Exception {
    var c = criarContratacao();
    var request = new FinanceiroRequest();
    request.setContratacaoId(c.getId());
    request.setDecisao("APROVAR");
    request.setValor(new BigDecimal("1250.50"));
    financeiro.analisar(request);
    entityManager.flush();
    entityManager.clear();
    financeiro.liberarPagamento(c.getId());
    entityManager.flush();
    entityManager.clear();
    if (simulado) {
      mvc.perform(post("/api/cliente/contratacoes/" + c.getId() + "/pagamento-simulado")
          .header("Authorization", token("CLIENTE")))
          .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("PAGAMENTO_CONFIRMADO"));
      var data = contratacoes.findById(c.getId()).orElseThrow().getPagamentoConfirmadoEm();
      mvc.perform(post("/api/cliente/contratacoes/" + c.getId() + "/pagamento-simulado")
          .header("Authorization", token("CLIENTE"))).andExpect(status().isOk());
      assertEquals(data, contratacoes.findById(c.getId()).orElseThrow().getPagamentoConfirmadoEm());
      assertEquals(1L, entityManager.createQuery("select count(e) from EtapaServico e where e.contratacaoId = :id and e.etapa = 'PAGAMENTO_CONFIRMADO'", Long.class).setParameter("id", c.getId()).getSingleResult());
    } else {
      financeiro.confirmarPagamento(c.getId());
    }
    var paga = contratacoes.findById(c.getId()).orElseThrow();
    assertEquals(simulado, paga.getPagamentoSimulado());
    assertNotNull(paga.getPagamentoConfirmadoEm());
    mvc.perform(get("/api/financeiro/contratacoes").header("Authorization", token("FINANCEIRO")))
        .andExpect(status().isOk()).andExpect(jsonPath("$[0].valor").value(1250.50))
        .andExpect(jsonPath("$[0].pagamentoSimulado").value(simulado));
    entityManager.flush();
    entityManager.clear();
    financeiro.liberarOrdemServico(c.getId());
    var aceitar = new ServicosRequest();
    org.springframework.test.util.ReflectionTestUtils.setField(aceitar, "contratacaoId", c.getId());
    motoristaServicos.aceitar(users.get("MOTORISTA").getId(), aceitar);
    var posicao = new RastreamentoRequest();
    posicao.setLatitude(-22.8);
    posicao.setLongitude(-43.3);
    tracking.atualizarPosicao(users.get("MOTORISTA").getId(), posicao);
    assertEquals("EM_VIAGEM", contratacoes.findById(c.getId()).orElseThrow().getStatus());
    assertEquals("EM_VIAGEM", servicos.findByContratacaoId(c.getId()).orElseThrow().getStatus());
    assertNotNull(tracking.buscarClienteAtual(users.get("CLIENTE").getId()));
    Long motoristaId =
        motoristas.findByUsuarioId(users.get("MOTORISTA").getId()).orElseThrow().getId();
    mvc.perform(
            get("/api/financeiro/motoristas/" + motoristaId)
                .header("Authorization", token("FINANCEIRO")))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.servicos.length()").value(1))
        .andExpect(jsonPath("$.servicos[0].contratacaoId").value(c.getId().intValue()))
        .andExpect(jsonPath("$.servicos[0].origemCidade").value("Caxias"))
        .andExpect(jsonPath("$.statusOperacional").value("EM_VIAGEM"));
  }

  @Test
  void operacionalRespondeOcorrenciaEncaminhadaEEntregaAoMotorista() throws Exception {
    var original = atendimento("MOTORISTA", "ACIDENTE");
    ocorrencias.encaminhar(original.getId(), false, users.get("CENTRAL").getEmail());
    var op =
        atendimentos.findAll().stream()
            .filter(a -> "OCORRENCIA_OPERACIONAL".equals(a.getTipo()))
            .findFirst()
            .orElseThrow();
    mvc.perform(
            get("/api/operacional/ocorrencias/" + op.getId())
                .header("Authorization", token("OPERACIONAL")))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.motoristaNome").value("MOTORISTA"))
        .andExpect(jsonPath("$.tipo").value("ACIDENTE"))
        .andExpect(jsonPath("$.historico").isArray());
    mvc.perform(
            post("/api/operacional/ocorrencias/" + op.getId() + "/responder")
                .header("Authorization", token("OPERACIONAL"))
                .contentType("application/json")
                .content("{\"mensagem\":\"Equipe operacional acionada\"}"))
        .andExpect(status().isOk());
    mvc.perform(get("/api/motorista/atendimentos").header("Authorization", token("MOTORISTA")))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$[0].respostaCentral").value("Equipe operacional acionada"));
    mvc.perform(
            patch("/api/operacional/ocorrencias/" + op.getId() + "/status")
                .header("Authorization", token("OPERACIONAL"))
                .contentType("application/json")
                .content("{\"status\":\"CRITICO\"}"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.status").value("CRITICO"));
  }

  @Test
  void frotaPreservaCamposLegadosEForneceAliasesEHistorico() throws Exception {
    var frota = context.getBean(com.nexora.backend.operacional.ReboqueRepository.class);
    var reboque = new com.nexora.backend.operacional.Reboque();
    reboque.setPlaca("ABC1D23");
    reboque.setModelo("Teste");
    reboque.setCapacidadeKg(BigDecimal.TEN);
    reboque.setStatus("DISPONIVEL");
    reboque.setCriadoEm(LocalDateTime.now());
    reboque.setAtualizadoEm(LocalDateTime.now());
    reboque = frota.saveAndFlush(reboque);
    mvc.perform(get("/api/operacional/reboques").header("Authorization", token("OPERACIONAL")))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$[0].status").value("DISPONIVEL"))
        .andExpect(jsonPath("$[0].situacao").value("DISPONIVEL"))
        .andExpect(jsonPath("$[0].tipo").value("REBOQUE"));
    mvc.perform(
            get("/api/operacional/reboques/" + reboque.getId() + "/historico")
                .header("Authorization", token("OPERACIONAL")))
        .andExpect(status().isOk())
        .andExpect(content().json("[]"));
  }

  @Test
  void tentativaDeResponderClientePelaAbaMotoristaRetorna404() throws Exception {
    var a = atendimento("CLIENTE", "DUVIDA");
    mvc.perform(
            post("/api/central/motoristas/atendimentos/" + a.getId() + "/respostas")
                .header("Authorization", token("CENTRAL"))
                .contentType("application/json")
                .content("{\"mensagem\":\"Não pode\"}"))
        .andExpect(status().isNotFound());
    assertTrue(eventos.findByAtendimentoIdOrderByCriadoEmAscIdAsc(a.getId()).isEmpty());
  }

  @Test
  void oficioNaoPodeSerEnviadoAoProprioSetor() throws Exception {
    var dados =
        new MockMultipartFile(
            "dados",
            "dados.json",
            "application/json",
            "{\"destinatario\":\"CENTRAL\",\"assunto\":\"Teste\",\"descricao\":\"Teste\"}"
                .getBytes());
    mvc.perform(
            multipart("/api/central/oficios").file(dados).header("Authorization", token("CENTRAL")))
        .andExpect(status().isBadRequest());
    assertEquals(0, oficios.count());
  }

  @Test
  void financeiroNaoConsultaTrackingInterno() throws Exception {
    mvc.perform(
            get("/api/rastreamento/interno/motorista/1")
                .header("Authorization", token("FINANCEIRO")))
        .andExpect(status().isForbidden());
  }

  @Test
  void indicadoresUsamSomenteColunasExistentes() throws Exception {
    mvc.perform(get("/api/adm/indicadores").header("Authorization", token("ADM")))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.totalClientes").value(1))
        .andExpect(jsonPath("$.valorTotalContratacoes").value(0));
  }

  @Test
  void colaboradoresConsultamCamposDoSchemaInspecionado() throws Exception {
    mvc.perform(get("/api/adm/colaboradores").header("Authorization", token("ADM")))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.length()").value(3));
  }

  @Test
  void assinaturaDeEtapaSobreviveAoArmazenamento() {
    etapas.criarEtapa(999L, "PRECISAO");
    entityManager.flush();
    entityManager.clear();
    assertNotNull(etapas.buscarEtapaAtiva(999L, "PRECISAO"));
  }

  @Test
  void financeiroConsultaDetalheSemServicos() throws Exception {
    Long id = motoristas.findByUsuarioId(users.get("MOTORISTA").getId()).orElseThrow().getId();
    mvc.perform(
            get("/api/financeiro/motoristas/" + id).header("Authorization", token("FINANCEIRO")))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.id").value(id.intValue()))
        .andExpect(jsonPath("$.nome").value("MOTORISTA"))
        .andExpect(jsonPath("$.email").value("motorista@test.invalid"))
        .andExpect(jsonPath("$.servicos").isArray())
        .andExpect(jsonPath("$.servicos.length()").value(0))
        .andExpect(jsonPath("$.senhaHash").doesNotExist());
  }

  @Test
  void detalheMotoristaInexistenteRetorna404EmVezDeSessaoExpirada() throws Exception {
    mvc.perform(
            get("/api/financeiro/motoristas/999999").header("Authorization", token("FINANCEIRO")))
        .andExpect(status().isNotFound());
  }

  @Test
  void centralNaoAcessaDetalheFinanceiro() throws Exception {
    Long id = motoristas.findByUsuarioId(users.get("MOTORISTA").getId()).orElseThrow().getId();
    mvc.perform(get("/api/financeiro/motoristas/" + id).header("Authorization", token("CENTRAL")))
        .andExpect(status().isForbidden());
  }

  @Test
  void erroDeRotaMantem404NoDespachoInterno() throws Exception {
    mvc.perform(
            get("/error")
                .with(
                    request -> {
                      request.setDispatcherType(jakarta.servlet.DispatcherType.ERROR);
                      return request;
                    })
                .requestAttr(jakarta.servlet.RequestDispatcher.ERROR_STATUS_CODE, 404))
        .andExpect(status().isNotFound());
  }

  Contratacao criarContratacao() {
    var c = new Contratacao();
    c.setClienteId(clientes.findByUsuarioId(users.get("CLIENTE").getId()).orElseThrow().getId());
    c.setOrigemCep("25000000");
    c.setOrigemLogradouro("Origem");
    c.setOrigemNumero("1");
    c.setOrigemBairro("Centro");
    c.setOrigemCidade("Caxias");
    c.setOrigemUf("RJ");
    c.setDestinoCep("20000000");
    c.setDestinoLogradouro("Destino");
    c.setDestinoNumero("2");
    c.setDestinoBairro("Centro");
    c.setDestinoCidade("Rio");
    c.setDestinoUf("RJ");
    c.setTipoCarga("GERAL");
    c.setDescricaoCarga("Teste");
    c.setPesoTotal(BigDecimal.TEN);
    c.setQuantidadeVolumes(1);
    c.setComprimento(BigDecimal.ONE);
    c.setLargura(BigDecimal.ONE);
    c.setAltura(BigDecimal.ONE);
    c.setDataDesejada(LocalDate.now().plusDays(1));
    c.setPeriodoPreferencial("MANHA");
    c.setStatus("SOLICITADO");
    c.setCriadoEm(LocalDateTime.now());
    c.setAtualizadoEm(LocalDateTime.now());
    c = contratacoes.saveAndFlush(c);
    etapas.criarEtapa(c.getId(), "SOLICITACAO");
    return c;
  }

  @Test
  void pagamentoSimuladoRespeitaAutenticacaoPropriedadeEEstado() throws Exception {
    var c = criarContratacao();
    String rota = "/api/cliente/contratacoes/" + c.getId() + "/pagamento-simulado";
    mvc.perform(post(rota)).andExpect(status().isUnauthorized());
    mvc.perform(post(rota).header("Authorization", token("MOTORISTA"))).andExpect(status().isForbidden());
    mvc.perform(get(rota).header("Authorization", token("CLIENTE")))
        .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("SOLICITADO"));
    var outro = new UsuarioAuth();
    outro.setNome("Outro"); outro.setEmail("outro@test.invalid"); outro.setTipoUsuario("CLIENTE");
    outro.setAtivo(true); outro.setBloqueado(false); outro.setSenhaHash("teste"); outro.setTentativasLogin(0);
    outro = usuarios.save(outro);
    var cliente = new Cliente(); cliente.setUsuarioId(outro.getId()); cliente.setCpf("11122233344"); cliente.setTelefone("21977777777"); clientes.save(cliente);
    String tokenOutro = "Bearer " + jwt.gerarToken(outro);
    mvc.perform(get(rota).header("Authorization", tokenOutro)).andExpect(status().isNotFound());
    mvc.perform(post(rota).header("Authorization", tokenOutro)).andExpect(status().isNotFound());
    mvc.perform(post("/api/financeiro/confirmar-pagamento/" + c.getId()).header("Authorization", token("CLIENTE")))
        .andExpect(status().isForbidden());
    mvc.perform(post(rota).header("Authorization", token("CLIENTE"))).andExpect(status().isConflict());
    assertEquals("SOLICITADO", contratacoes.findById(c.getId()).orElseThrow().getStatus());
  }

  @ParameterizedTest
  @org.junit.jupiter.params.provider.ValueSource(strings = {"null", "0", "-1", "1.234", "1000000000000"})
  void aprovacaoExigeValorValido(String valor) throws Exception {
    var c = criarContratacao();
    mvc.perform(post("/api/financeiro/analisar").header("Authorization", token("FINANCEIRO"))
        .contentType("application/json").content("{\"contratacaoId\":" + c.getId() + ",\"decisao\":\"APROVAR\",\"valor\":" + valor + "}"))
        .andExpect(status().isBadRequest());
    assertEquals("SOLICITADO", contratacoes.findById(c.getId()).orElseThrow().getStatus());
  }

  @Test
  void contratacaoLegadaRecebeValorSemMudarStatusOuEtapa() throws Exception {
    var c = criarContratacao();
    etapas.consumirEtapa(c.getId(), "SOLICITACAO");
    etapas.criarEtapa(c.getId(), "APROVACAO_FINANCEIRA");
    c.setStatus("APROVADO_FINANCEIRO"); contratacoes.saveAndFlush(c);
    mvc.perform(post("/api/financeiro/definir-valor/" + c.getId()).header("Authorization", token("FINANCEIRO"))
        .contentType("application/json").content("{\"valor\":250.75}"))
        .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("APROVADO_FINANCEIRO"));
    financeiro.liberarPagamento(c.getId());
    mvc.perform(get("/api/cliente/contratacoes/" + c.getId() + "/pagamento-simulado").header("Authorization", token("CLIENTE")))
        .andExpect(status().isOk()).andExpect(jsonPath("$.valor").value(250.75));
  }

  @Autowired com.nexora.backend.financeiro.estornos.EstornoService estornos;
  @Autowired com.nexora.backend.financeiro.lancamentos.LancamentoFinanceiroService lancamentos;

  Contratacao pagarContratacaoIntegrada() {
    var c=criarContratacao();var r=new FinanceiroRequest();
    r.setContratacaoId(c.getId());r.setDecisao("APROVAR");r.setValor(new BigDecimal("150.50"));
    financeiro.analisar(r);financeiro.liberarPagamento(c.getId());
    financeiro.confirmarPagamentoSimulado(c.getId(),c.getClienteId());
    entityManager.flush();entityManager.clear();
    return contratacoes.findById(c.getId()).orElseThrow();
  }

  @Test
  void pagamentoAlimentaBalancoECaixaUmaUnicaVez() throws Exception {
    var c=pagarContratacaoIntegrada();
    financeiro.confirmarPagamentoSimulado(c.getId(),c.getClienteId());
    assertEquals(1L,entityManager.createQuery("select count(l) from LancamentoFinanceiro l",Long.class).getSingleResult());
    mvc.perform(get("/api/financeiro/balanco-patrimonial").header("Authorization",token("FINANCEIRO")))
        .andExpect(status().isOk()).andExpect(jsonPath("$.relatorio.receitaBruta").value(150.50))
        .andExpect(jsonPath("$.relatorio.saldoCaixa").value(150.50))
        .andExpect(jsonPath("$.historico[0].contratacaoId").value(c.getId().intValue()))
        .andExpect(jsonPath("$.historico[0].simulado").value(true));
    mvc.perform(get("/api/financeiro/fluxo-caixa").param("mes",String.valueOf(LocalDate.now().getMonthValue())).param("ano",String.valueOf(LocalDate.now().getYear()))
        .header("Authorization",token("FINANCEIRO")))
        .andExpect(status().isOk()).andExpect(jsonPath("$.receitas.length()").value(1))
        .andExpect(jsonPath("$.saldoFinal").value(150.50)).andExpect(jsonPath("$.resumoAnual.length()").value(12));
  }

  @Test
  void lancamentosManuaisRespeitamCaixaPatrimonioPeriodoEIdempotencia() throws Exception {
    pagarContratacaoIntegrada();
    var anterior=LocalDate.now().withDayOfMonth(1).minusDays(1);
    lancamentos.adicionar(new com.nexora.backend.financeiro.lancamentos.LancamentoFinanceiroService.NovoLancamento(
        "RECEITA","Saldo de teste anterior",new BigDecimal("50.00"),anterior,UUID.randomUUID()),"financeiro@test.invalid");
    for(String tipo:List.of("CUSTO","DESPESA","IMPOSTO","ATIVO","PASSIVO")){
      String body="{\"tipo\":\""+tipo+"\",\"descricao\":\"Teste de integração\",\"valor\":10.25,\"data\":\""+LocalDate.now()+"\",\"chave\":\""+UUID.randomUUID()+"\"}";
      for(int i=0;i<2;i++)mvc.perform(post("/api/financeiro/balanco-patrimonial/lancamentos")
          .header("Authorization",token("FINANCEIRO")).contentType("application/json").content(body)).andExpect(status().isOk());
    }
    entityManager.flush();entityManager.clear();
    mvc.perform(get("/api/financeiro/balanco-patrimonial").header("Authorization",token("FINANCEIRO")))
        .andExpect(status().isOk()).andExpect(jsonPath("$.historico.length()").value(7))
        .andExpect(jsonPath("$.relatorio.saldoCaixa").value(169.75))
        .andExpect(jsonPath("$.relatorio.ativos").value(180.00))
        .andExpect(jsonPath("$.relatorio.passivos").value(10.25))
        .andExpect(jsonPath("$.relatorio.patrimonioLiquido").value(169.75));
    mvc.perform(get("/api/financeiro/fluxo-caixa").param("mes",String.valueOf(LocalDate.now().getMonthValue())).param("ano",String.valueOf(LocalDate.now().getYear()))
        .header("Authorization",token("FINANCEIRO")))
        .andExpect(status().isOk()).andExpect(jsonPath("$.saldoInicial").value(50))
        .andExpect(jsonPath("$.saldoFinal").value(169.75)).andExpect(jsonPath("$.despesas.length()").value(3))
        .andExpect(jsonPath("$.receitas.length()").value(1));
  }

  @ParameterizedTest
  @org.junit.jupiter.params.provider.ValueSource(booleans={true,false})
  void estornoBloqueiaOSConfirmaOuRejeitaSemDuplicar(boolean confirmar) throws Exception {
    var c=pagarContratacaoIntegrada();String rota="/api/cliente/contratacoes/"+c.getId()+"/estorno";
    String solicitacao="{\"motivo\":\"Solicito devolução fictícia integral do serviço\"}";
    mvc.perform(get(rota).header("Authorization",token("CLIENTE")))
        .andExpect(status().isOk()).andExpect(jsonPath("$.podeSolicitar").value(true));
    for(int i=0;i<2;i++)mvc.perform(post(rota).header("Authorization",token("CLIENTE"))
        .contentType("application/json").content(solicitacao)).andExpect(status().isOk());
    Long id=estornos.consultarCliente(c.getId(),users.get("CLIENTE").getEmail()).estorno().id();
    assertEquals(1L,entityManager.createQuery("select count(e) from Estorno e",Long.class).getSingleResult());
    mvc.perform(post("/api/financeiro/liberar-ordem-servico/"+c.getId()).header("Authorization",token("FINANCEIRO")))
        .andExpect(status().isConflict());
    String decisao="/api/financeiro/estornos/"+id+(confirmar?"/confirmar":"/rejeitar");
    for(int i=0;i<2;i++)mvc.perform(post(decisao).header("Authorization",token("FINANCEIRO"))
        .contentType("application/json").content(confirmar?"":"{\"observacao\":\"Solicitação analisada e rejeitada no teste\"}"))
        .andExpect(status().isOk());
    entityManager.flush();entityManager.clear();
    var atual=contratacoes.findById(c.getId()).orElseThrow();
    assertEquals("PAGAMENTO_CONFIRMADO",atual.getStatus());
    assertEquals(confirmar?"ESTORNO_CONFIRMADO":"REJEITADO",atual.getEstornoStatus());
    assertEquals(new BigDecimal("150.50"),atual.getValor());
    mvc.perform(get("/api/financeiro/balanco-patrimonial").header("Authorization",token("FINANCEIRO")))
        .andExpect(status().isOk()).andExpect(jsonPath("$.relatorio.estornos").value(confirmar?150.50:0))
        .andExpect(jsonPath("$.relatorio.saldoCaixa").value(confirmar?0:150.50));
    mvc.perform(post("/api/financeiro/liberar-ordem-servico/"+c.getId()).header("Authorization",token("FINANCEIRO")))
        .andExpect(status().is(confirmar?409:200));
  }

  @Test
  void estornoNaoPodeSerSolicitadoAposOSOuPagamentoManual() throws Exception {
    var c=pagarContratacaoIntegrada();financeiro.liberarOrdemServico(c.getId());
    mvc.perform(post("/api/cliente/contratacoes/"+c.getId()+"/estorno").header("Authorization",token("CLIENTE"))
        .contentType("application/json").content("{\"motivo\":\"Estorno não permitido após liberação\"}"))
        .andExpect(status().isConflict());
    assertEquals(0L,entityManager.createQuery("select count(e) from Estorno e",Long.class).getSingleResult());
  }

  @Test
  void financeiroIntegradoMantemPermissoesEValidacoes() throws Exception {
    for(String rota:List.of("/api/financeiro/balanco-patrimonial","/api/financeiro/fluxo-caixa?mes=11&ano=2026","/api/financeiro/estornos")){
      mvc.perform(get(rota)).andExpect(status().isUnauthorized());
      mvc.perform(get(rota).header("Authorization",token("CLIENTE"))).andExpect(status().isForbidden());
      mvc.perform(get(rota).header("Authorization",token("CENTRAL"))).andExpect(status().isForbidden());
    }
    mvc.perform(get("/api/financeiro/fluxo-caixa?mes=13&ano=2026").header("Authorization",token("FINANCEIRO"))).andExpect(status().isBadRequest());
    mvc.perform(post("/api/financeiro/balanco-patrimonial/lancamentos").header("Authorization",token("FINANCEIRO"))
        .contentType("application/json").content("{\"tipo\":\"ESTORNO\",\"descricao\":\"Forjado\",\"valor\":10,\"data\":\""+LocalDate.now()+"\",\"chave\":\""+UUID.randomUUID()+"\"}"))
        .andExpect(status().isBadRequest());
    mvc.perform(post("/api/financeiro/balanco-patrimonial/lancamentos").header("Authorization",token("FINANCEIRO"))
        .contentType("application/json").content("{\"tipo\":\"DESPESA\",\"descricao\":\"Inválido\",\"valor\":-10,\"data\":\""+LocalDate.now()+"\",\"chave\":\""+UUID.randomUUID()+"\"}"))
        .andExpect(status().isBadRequest());
    var c=pagarContratacaoIntegrada();
    var outro=new Cliente();outro.setUsuarioId(users.get("MOTORISTA").getId());outro.setCpf("55566677788");outro.setTelefone("21912345678");outro=clientes.save(outro);
    c.setClienteId(outro.getId());contratacoes.saveAndFlush(c);
    String rota="/api/cliente/contratacoes/"+c.getId()+"/estorno";
    mvc.perform(get(rota).header("Authorization",token("CLIENTE"))).andExpect(status().isNotFound());
    mvc.perform(post(rota).header("Authorization",token("CLIENTE"))
        .contentType("application/json").content("{\"motivo\":\"Tentativa em contratação de outro cliente\"}"))
        .andExpect(status().isNotFound());
  }

  @Test
  void painelFinanceiroReconciliaValoresEExcluiServicoComEstorno() throws Exception {
    var paga=pagarContratacaoIntegrada();var pendente=criarContratacao();
    var r=new FinanceiroRequest();r.setContratacaoId(pendente.getId());r.setDecisao("APROVAR");r.setValor(new BigDecimal("80.00"));
    financeiro.analisar(r);financeiro.liberarPagamento(pendente.getId());
    mvc.perform(get("/api/financeiro/painel")).andExpect(status().isUnauthorized());
    mvc.perform(get("/api/financeiro/painel").header("Authorization",token("CLIENTE"))).andExpect(status().isForbidden());
    mvc.perform(get("/api/financeiro/painel").header("Authorization",token("CENTRAL"))).andExpect(status().isForbidden());
    mvc.perform(get("/api/financeiro/painel").header("Authorization",token("FINANCEIRO")))
        .andExpect(status().isOk()).andExpect(jsonPath("$.receitasMes").value(150.50))
        .andExpect(jsonPath("$.saldoAtual").value(150.50)).andExpect(jsonPath("$.contasReceber").value(80))
        .andExpect(jsonPath("$.grafico.length()").value(6)).andExpect(jsonPath("$.servicosLiberacao.length()").value(1))
        .andExpect(jsonPath("$.servicosLiberacao[0].valor").value(150.50))
        .andExpect(jsonPath("$.movimentacoes[0].simulado").value(true));
    estornos.solicitar(paga.getId(),users.get("CLIENTE").getEmail(),new com.nexora.backend.financeiro.estornos.EstornoService.Solicitar("Solicitação fictícia de teste do painel"));
    mvc.perform(get("/api/financeiro/painel").header("Authorization",token("FINANCEIRO")))
        .andExpect(status().isOk()).andExpect(jsonPath("$.estornosPendentes").value(150.50))
        .andExpect(jsonPath("$.servicosLiberacao.length()").value(0))
        .andExpect(jsonPath("$.saldoAtual").value(150.50));
  }

  @Autowired com.nexora.backend.financeiro.tickets.TicketFinanceiroService ticketsFinanceiros;

  @Test
  void ticketsPersistemConversaReenvioConclusaoEReabertura() throws Exception {
    var c=criarContratacao();var chave=UUID.randomUUID();
    String json="{\"clienteId\":"+c.getClienteId()+",\"contratacaoId\":"+c.getId()+",\"tipo\":\"PEDIDO\",\"assunto\":\"Conversa sobre a contratação\",\"mensagem\":\"Olá, precisamos confirmar as informações.\",\"chave\":\""+chave+"\"}";
    for(int i=0;i<2;i++)mvc.perform(post("/api/financeiro/tickets").header("Authorization",token("FINANCEIRO"))
      .contentType("application/json").content(json)).andExpect(status().isOk()).andExpect(jsonPath("$.mensagens.length()").value(1))
      .andExpect(jsonPath("$.mensagens[0].remetente").value("FINANCEIRO"));
    Long id=entityManager.createQuery("select t.id from TicketFinanceiro t where t.chave=:chave",Long.class).setParameter("chave",chave.toString()).getSingleResult();
    entityManager.flush();entityManager.clear();
    mvc.perform(get("/api/cliente/tickets").header("Authorization",token("CLIENTE"))).andExpect(status().isOk())
      .andExpect(jsonPath("$.length()").value(1)).andExpect(jsonPath("$[0].status").value("AGUARDANDO_CLIENTE"));
    String mensagem="{\"mensagem\":\"Olá, informações confirmadas.\",\"chave\":\""+UUID.randomUUID()+"\"}";
    for(int i=0;i<2;i++)mvc.perform(post("/api/cliente/tickets/"+id+"/mensagens").header("Authorization",token("CLIENTE"))
      .contentType("application/json").content(mensagem)).andExpect(status().isOk()).andExpect(jsonPath("$.mensagens.length()").value(2))
      .andExpect(jsonPath("$.status").value("RESPONDIDO")).andExpect(jsonPath("$.mensagens[1].remetente").value("CLIENTE"));
    mvc.perform(patch("/api/financeiro/tickets/"+id+"/status").header("Authorization",token("FINANCEIRO"))
      .contentType("application/json").content("{\"status\":\"CONCLUIDO\"}")).andExpect(status().isOk());
    mvc.perform(post("/api/cliente/tickets/"+id+"/mensagens").header("Authorization",token("CLIENTE"))
      .contentType("application/json").content("{\"mensagem\":\"Nova tentativa após conclusão\",\"chave\":\""+UUID.randomUUID()+"\"}"))
      .andExpect(status().isConflict());
    mvc.perform(patch("/api/financeiro/tickets/"+id+"/status").header("Authorization",token("FINANCEIRO"))
      .contentType("application/json").content("{\"status\":\"EM_ANDAMENTO\"}")).andExpect(status().isOk());
    mvc.perform(post("/api/financeiro/tickets/"+id+"/mensagens").header("Authorization",token("FINANCEIRO"))
      .contentType("application/json").content("{\"mensagem\":\"Ticket reaberto para continuidade.\",\"chave\":\""+UUID.randomUUID()+"\"}"))
      .andExpect(status().isOk()).andExpect(jsonPath("$.mensagens.length()").value(3)).andExpect(jsonPath("$.status").value("AGUARDANDO_CLIENTE"));
    assertEquals(0L,entityManager.createQuery("select count(l) from LancamentoFinanceiro l",Long.class).getSingleResult());
  }

  @Test
  void ticketsIsolamClienteEPerfisSemConfiarNoClienteIdDoNavegador() throws Exception {
    var c=criarContratacao();
    var t=ticketsFinanceiros.abrir(new com.nexora.backend.financeiro.tickets.TicketFinanceiroService.Novo(c.getClienteId(),c.getId(),null,"PEDIDO","Teste de isolamento","Mensagem privada do Financeiro",UUID.randomUUID()),users.get("FINANCEIRO").getEmail(),true);
    var u=new UsuarioAuth();u.setNome("Outro cliente");u.setEmail("outro-ticket@test.invalid");u.setTipoUsuario("CLIENTE");u.setAtivo(true);u.setBloqueado(false);u.setSenhaHash("teste");u.setTentativasLogin(0);u=usuarios.save(u);
    var outro=new Cliente();outro.setUsuarioId(u.getId());outro.setCpf("10120230344");outro.setTelefone("21988889999");outro=clientes.save(outro);
    String tokenOutro="Bearer "+jwt.gerarToken(u);
    mvc.perform(get("/api/cliente/tickets").header("Authorization",tokenOutro)).andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(0));
    mvc.perform(get("/api/cliente/tickets/"+t.id()).header("Authorization",tokenOutro)).andExpect(status().isNotFound());
    mvc.perform(post("/api/cliente/tickets/"+t.id()+"/mensagens").header("Authorization",tokenOutro).contentType("application/json")
      .content("{\"mensagem\":\"Tentativa não autorizada\",\"chave\":\""+UUID.randomUUID()+"\"}")).andExpect(status().isNotFound());
    mvc.perform(post("/api/cliente/tickets").header("Authorization",tokenOutro).contentType("application/json")
      .content("{\"clienteId\":"+c.getClienteId()+",\"tipo\":\"SUPORTE\",\"assunto\":\"Tentativa não autorizada\",\"mensagem\":\"Texto\",\"chave\":\""+UUID.randomUUID()+"\"}"))
      .andExpect(status().isForbidden());
    mvc.perform(get("/api/financeiro/tickets")).andExpect(status().isUnauthorized());
    for(String perfil:List.of("CLIENTE","CENTRAL","OPERACIONAL","MOTORISTA"))
      mvc.perform(get("/api/financeiro/tickets").header("Authorization",token(perfil))).andExpect(status().isForbidden());
    mvc.perform(patch("/api/financeiro/tickets/"+t.id()+"/status").header("Authorization",token("CLIENTE"))
      .contentType("application/json").content("{\"status\":\"CONCLUIDO\"}")).andExpect(status().isForbidden());
    mvc.perform(post("/api/financeiro/tickets").header("Authorization",token("FINANCEIRO"))
      .contentType("application/json").content("{\"clienteId\":"+outro.getId()+",\"contratacaoId\":"+c.getId()+",\"tipo\":\"PEDIDO\",\"assunto\":\"Vínculo inválido\",\"mensagem\":\"Texto\",\"chave\":\""+UUID.randomUUID()+"\"}"))
      .andExpect(status().isNotFound());
  }

  @Test
  void clienteDeveSolicitarEncaminhamentoPelaCentral() throws Exception {
    String chave=UUID.randomUUID().toString();
    String json="{\"tipo\":\"SUPORTE\",\"assunto\":\"Dúvida sobre pagamento\",\"mensagem\":\"Preciso conversar com o Financeiro\",\"chave\":\""+chave+"\"}";
    mvc.perform(post("/api/cliente/tickets").header("Authorization",token("CLIENTE")).contentType("application/json").content(json))
      .andExpect(status().isForbidden());
    mvc.perform(post("/api/cliente/tickets").header("Authorization",token("CLIENTE")).contentType("application/json").content(json.replace("Preciso conversar com o Financeiro","Outra mensagem com a mesma chave")))
      .andExpect(status().isForbidden());
    mvc.perform(post("/api/cliente/tickets").header("Authorization",token("CLIENTE")).contentType("application/json").content(json.replace("Preciso conversar com o Financeiro","   ")))
      .andExpect(status().isBadRequest());
  }

  @Test
  void ticketDeEstornoValidaVinculoENaoConfirmaOperacaoFinanceira() throws Exception {
    var c=pagarContratacaoIntegrada();
    var e=estornos.solicitar(c.getId(),users.get("CLIENTE").getEmail(),new com.nexora.backend.financeiro.estornos.EstornoService.Solicitar("Solicito devolução fictícia integral de teste"));
    var novo=new com.nexora.backend.financeiro.tickets.TicketFinanceiroService.Novo(c.getClienteId(),c.getId(),e.id(),"ESTORNO","Conversa sobre o estorno","Vamos analisar sua solicitação.",UUID.randomUUID());
    var t=ticketsFinanceiros.abrir(novo,users.get("FINANCEIRO").getEmail(),true);
    assertEquals(e.id(),t.estornoId());assertEquals("SOLICITACAO_RECEBIDA",estornos.consultar(e.id()).status());
    assertEquals(1L,entityManager.createQuery("select count(l) from LancamentoFinanceiro l",Long.class).getSingleResult());
    assertThrows(IllegalStateException.class,()->ticketsFinanceiros.abrir(new com.nexora.backend.financeiro.tickets.TicketFinanceiroService.Novo(c.getClienteId(),c.getId(),e.id(),"ESTORNO","Outra conversa","Mesmo estorno",UUID.randomUUID()),users.get("FINANCEIRO").getEmail(),true));
  }

  @Test
  void corsAceitaPreflightDoFrontendLocal() throws Exception {
    mvc.perform(options("/api/login")
        .header("Origin", "http://localhost:3000")
        .header("Access-Control-Request-Method", "POST")
        .header("Access-Control-Request-Headers", "Content-Type"))
        .andExpect(status().isOk())
        .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:3000"));
  }

  @Test
  void corsRejeitaOrigemNaoAutorizada() throws Exception {
    mvc.perform(options("/api/login")
        .header("Origin", "https://origem-nao-autorizada.invalid")
        .header("Access-Control-Request-Method", "POST"))
        .andExpect(status().isForbidden())
        .andExpect(header().doesNotExist("Access-Control-Allow-Origin"));
  }

  com.nexora.backend.motorista.servicos.Servicos viagemAtivaNova() {
    var c=criarContratacao();c.setStatus("MOTORISTA_DESIGNADO");contratacoes.save(c);
    var s=new com.nexora.backend.motorista.servicos.Servicos();s.setContratacaoId(c.getId());
    s.setMotoristaId(motoristas.findByUsuarioId(users.get("MOTORISTA").getId()).orElseThrow().getId());
    s.setStatus("ACEITO");s.setLiberadoEm(LocalDateTime.now());s.setAceitoEm(LocalDateTime.now());s.setAtualizadoEm(LocalDateTime.now());
    return servicos.saveAndFlush(s);
  }
  @Test
  void chegadaSaidaExigemOrdemESaoIdempotentesEConcluemViagem() throws Exception {
    var s=viagemAtivaNova();String base="/api/motorista/viagens/"+s.getId();
    mvc.perform(post(base+"/marcos/SAIDA_ORIGEM").header("Authorization",token("MOTORISTA"))).andExpect(status().isConflict());
    mvc.perform(put(base+"/pontos").header("Authorization",token("MOTORISTA")).contentType("application/json")
      .content("{\"origemLatitude\":-22.7,\"origemLongitude\":-43.3,\"destinoLatitude\":-22.8,\"destinoLongitude\":-43.4}"))
      .andExpect(status().isOk()).andExpect(jsonPath("$.pontos.origemLatitude").value(-22.7));
    var primeira=mvc.perform(post(base+"/marcos/CHEGADA_ORIGEM").header("Authorization",token("MOTORISTA"))).andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
    var repetida=mvc.perform(post(base+"/marcos/CHEGADA_ORIGEM").header("Authorization",token("MOTORISTA"))).andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
    assertEquals(primeira,repetida);
    mvc.perform(post(base+"/marcos/CHEGADA_DESTINO").header("Authorization",token("MOTORISTA"))).andExpect(status().isConflict());
    for(String marco:List.of("SAIDA_ORIGEM","CHEGADA_DESTINO","SAIDA_DESTINO"))
      mvc.perform(post(base+"/marcos/"+marco).header("Authorization",token("MOTORISTA"))).andExpect(status().isOk());
    mvc.perform(get(base+"/acompanhamento").header("Authorization",token("MOTORISTA")))
      .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("CONCLUIDO"))
      .andExpect(jsonPath("$.horarios.saidaDestino").isString());
    mvc.perform(post(base+"/marcos/SAIDA_DESTINO").header("Authorization",token("MOTORISTA"))).andExpect(status().isOk());
    assertEquals(1L,db.queryForObject("SELECT count(*) FROM nexora.nexo_notificacoes WHERE usuario_id=? AND chave_evento=?",Long.class,users.get("CLIENTE").getId(),"viagem-concluida:"+s.getId()));
    assertEquals(1L,db.queryForObject("SELECT count(*) FROM nexora.nexo_notificacoes WHERE usuario_id=? AND chave_evento=?",Long.class,users.get("OPERACIONAL").getId(),"viagem-concluida:"+s.getId()));
    assertEquals(0L,db.queryForObject("SELECT count(*) FROM nexora.nexo_notificacoes WHERE usuario_id=? AND chave_evento=?",Long.class,users.get("CENTRAL").getId(),"viagem-concluida:"+s.getId()));
    mvc.perform(post("/api/rastreamento/motorista/atualizar").header("Authorization",token("MOTORISTA"))
      .contentType("application/json").content("{\"latitude\":-22.7,\"longitude\":-43.3,\"servicoId\":"+s.getId()+"}"))
      .andExpect(status().isConflict());
    mvc.perform(get("/api/operacional/monitoramento").header("Authorization",token("OPERACIONAL")))
      .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(0));
  }
  @Test
  void acompanhamentoProtegePerfisEClienteNaoRecebeGpsOuDocumentos() throws Exception {
    var s=viagemAtivaNova();String base="/api/motorista/viagens/"+s.getId();
    mvc.perform(post(base+"/marcos/CHEGADA_ORIGEM")).andExpect(status().isUnauthorized());
    mvc.perform(post(base+"/marcos/CHEGADA_ORIGEM").header("Authorization",token("CLIENTE"))).andExpect(status().isForbidden());
    mvc.perform(get("/api/operacional/monitoramento/"+s.getId()+"/acompanhamento").header("Authorization",token("CLIENTE"))).andExpect(status().isForbidden());
    mvc.perform(get("/api/cliente/viagem-atual").header("Authorization",token("CLIENTE")))
      .andExpect(status().isOk()).andExpect(jsonPath("$.motoristaNome").value("MOTORISTA"))
      .andExpect(jsonPath("$.latitude").doesNotExist()).andExpect(jsonPath("$.longitude").doesNotExist())
      .andExpect(jsonPath("$.motoristaTelefone").doesNotExist()).andExpect(jsonPath("$.cpf").doesNotExist());
    mvc.perform(get("/api/cliente/viagem-atual").header("Authorization",token("MOTORISTA"))).andExpect(status().isForbidden());
    s.setMotoristaId(null);servicos.saveAndFlush(s);
    mvc.perform(get(base+"/acompanhamento").header("Authorization",token("MOTORISTA"))).andExpect(status().isNotFound());
    mvc.perform(post(base+"/marcos/CHEGADA_ORIGEM").header("Authorization",token("MOTORISTA"))).andExpect(status().isNotFound());
  }
  @Test
  void pontosInvalidosOuAlteradosAposChegadaSaoRejeitados() throws Exception {
    var s=viagemAtivaNova();String base="/api/motorista/viagens/"+s.getId();
    mvc.perform(put(base+"/pontos").header("Authorization",token("MOTORISTA")).contentType("application/json")
      .content("{\"origemLatitude\":999,\"origemLongitude\":0,\"destinoLatitude\":0,\"destinoLongitude\":0}"))
      .andExpect(status().isBadRequest());
    mvc.perform(post(base+"/marcos/CHEGADA_ORIGEM").header("Authorization",token("MOTORISTA"))).andExpect(status().isOk());
    mvc.perform(put(base+"/pontos").header("Authorization",token("MOTORISTA")).contentType("application/json")
      .content("{\"origemLatitude\":-22,\"origemLongitude\":-43,\"destinoLatitude\":-23,\"destinoLongitude\":-44}"))
      .andExpect(status().isConflict());
  }
  @Test
  void clienteNaoConsultaViagemDeOutroCliente() throws Exception {
    var s=viagemAtivaNova();var c=contratacoes.findById(s.getContratacaoId()).orElseThrow();
    var u=criar("OUTRO_CLIENTE");var cl=new Cliente();cl.setUsuarioId(u.getId());cl.setCpf("22233344455");cl.setTelefone("21999990000");cl=clientes.save(cl);
    c.setClienteId(cl.getId());contratacoes.saveAndFlush(c);
    mvc.perform(get("/api/cliente/viagem-atual").header("Authorization",token("CLIENTE"))).andExpect(status().isNotFound());
  }
  @Test
  void viagemLegadaConcluidaNaoInventaHorarios() throws Exception {
    var s=viagemAtivaNova();s.setStatus("CONCLUIDO");servicos.saveAndFlush(s);
    var c=contratacoes.findById(s.getContratacaoId()).orElseThrow();c.setStatus("CONCLUIDO");contratacoes.saveAndFlush(c);
    mvc.perform(get("/api/motorista/viagens/"+s.getId()+"/acompanhamento").header("Authorization",token("MOTORISTA")))
      .andExpect(status().isOk()).andExpect(jsonPath("$.etapa").value("ENTREGA_CONCLUIDA"))
      .andExpect(jsonPath("$.horarios.chegadaOrigem").doesNotExist());
    mvc.perform(get("/api/cliente/viagem-atual").header("Authorization",token("CLIENTE")))
      .andExpect(status().isOk()).andExpect(jsonPath("$.etapa").value("ENTREGA_CONCLUIDA"))
      .andExpect(jsonPath("$.horarios.saidaDestino").doesNotExist());
  }

  @ParameterizedTest
  @CsvSource({"ADM,200","CLIENTE,403","MOTORISTA,403","CENTRAL,403","FINANCEIRO,403","OPERACIONAL,403"})
  void administracaoExigeContaAdmEmTodasAsConsultas(String perfil,int esperado) throws Exception {
    for(String rota:List.of("/api/adm/indicadores","/api/adm/candidatos","/api/adm/colaboradores","/api/adm/setores","/api/adm/auditoria"))
      mvc.perform(get(rota).header("Authorization",token(perfil))).andExpect(status().is(esperado));
  }
  @Test
  void linksDaApiPrivadaNaoLiberamDadosSemTokenOuComTokenInventado() throws Exception {
    for(String rota:List.of("/api/adm/indicadores","/api/adm/candidatos","/api/central/clientes/atendimentos","/api/central/motoristas/atendimentos","/api/central/ocorrencias")) {
      mvc.perform(get(rota)).andExpect(status().isUnauthorized());
      mvc.perform(get(rota).header("Authorization","Bearer admin-inventado")).andExpect(status().isUnauthorized());
    }
  }
  @Test
  void administradorBloqueadoOuInativoNaoConsultaPerfilNemDados() throws Exception {
    String tokenAntes=token("ADM");var adm=users.get("ADM");adm.setBloqueado(true);usuarios.saveAndFlush(adm);
    mvc.perform(get("/api/perfil").header("Authorization",tokenAntes)).andExpect(status().isUnauthorized());
    mvc.perform(get("/api/adm/indicadores").header("Authorization",tokenAntes)).andExpect(status().isUnauthorized());
    adm.setBloqueado(false);adm.setAtivo(false);usuarios.saveAndFlush(adm);
    mvc.perform(get("/api/adm/candidatos").header("Authorization",tokenAntes)).andExpect(status().isUnauthorized());
  }
  @Test
  void candidaturaPublicaChegaAoAdministradorComCurriculoEProcessoSeletivo() throws Exception {
    long contasAntes=usuarios.count();
    byte[] pdf="%PDF-1.4\nCurriculo de teste\n%%EOF".getBytes(java.nio.charset.StandardCharsets.UTF_8);
    when(arquivosCandidatos.salvar(any())).thenReturn("curriculo-teste.pdf");
    when(arquivosCandidatos.abrir("curriculo-teste.pdf")).thenReturn(new org.springframework.core.io.ByteArrayResource(pdf));
    var dados=new MockMultipartFile("dados","dados.json","application/json",("{\"nome\":\"Candidato Teste\",\"email\":\"candidato@test.invalid\",\"telefone\":\"21999990000\",\"vaga\":\"Atendimento\"}").getBytes(java.nio.charset.StandardCharsets.UTF_8));
    mvc.perform(multipart("/api/trabalhe-conosco/candidaturas").file(dados).file(new MockMultipartFile("curriculo","curriculo.pdf","application/pdf",pdf)))
      .andExpect(status().isCreated()).andExpect(jsonPath("$.status").value("RECEBIDO"));
    assertEquals(contasAntes,usuarios.count());
    mvc.perform(get("/api/notificacoes").header("Authorization",token("ADM"))).andExpect(status().isOk()).andExpect(jsonPath("$.naoLidas").value(1)).andExpect(jsonPath("$.itens[0].titulo").value("Nova candidatura"));
    var candidato=entityManager.createQuery("select c from Candidato c",com.nexora.backend.administrativo.candidatos.Candidato.class).getSingleResult();
    String rota="/api/adm/candidatos/"+candidato.getId();
    mvc.perform(get("/api/adm/candidatos").header("Authorization",token("ADM"))).andExpect(status().isOk()).andExpect(jsonPath("$[0].nome").value("Candidato Teste"));
    mvc.perform(get(rota+"/curriculo")).andExpect(status().isUnauthorized());
    mvc.perform(get(rota+"/curriculo").header("Authorization",token("CENTRAL"))).andExpect(status().isForbidden());
    mvc.perform(get(rota+"/curriculo").header("Authorization",token("ADM"))).andExpect(status().isOk()).andExpect(content().contentType("application/pdf")).andExpect(content().bytes(pdf));
    mvc.perform(post(rota+"/aprovar").header("Authorization",token("ADM"))).andExpect(status().isConflict());
    mvc.perform(post(rota+"/agendar").header("Authorization",token("ADM")).contentType("application/json").content("{\"dataHora\":\""+LocalDateTime.now().plusDays(2)+"\"}"))
      .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("ENTREVISTA_AGENDADA"));
    mvc.perform(post(rota+"/entrevistado").header("Authorization",token("ADM"))).andExpect(status().isOk()).andExpect(jsonPath("$.status").value("ENTREVISTADO"));
    mvc.perform(post(rota+"/aprovar").header("Authorization",token("ADM"))).andExpect(status().isOk()).andExpect(jsonPath("$.status").value("APROVADO"));
  }
  @Test
  void pedidosFinalizadosEntramNosIndicadoresDoAdministrador() throws Exception {
    var c=criarContratacao();var pedido=new com.nexora.backend.pedidos.Pedido();
    pedido.setClienteId(c.getClienteId());pedido.setContratacaoId(c.getId());pedido.setNumero("PED-TESTE-FINALIZADO");
    pedido.setStatus("FINALIZADO");pedido.setDataSolicitacao(LocalDateTime.now());pedido.setCriadoEm(LocalDateTime.now());pedido.setAtualizadoEm(LocalDateTime.now());
    entityManager.persist(pedido);entityManager.flush();
    mvc.perform(get("/api/adm/indicadores").header("Authorization",token("ADM"))).andExpect(status().isOk())
      .andExpect(jsonPath("$.totalPedidos").value(1)).andExpect(jsonPath("$.pedidosConcluidos").value(1)).andExpect(jsonPath("$.pedidosNaoConcluidos").value(0));
  }

  @Test void centralEncaminhaFinanceiroRespondeEClienteRecebeSemCriarTicketDireto() throws Exception {
    var a=atendimento("CLIENTE","FINANCEIRO");
    for(int tentativa=0;tentativa<2;tentativa++)mvc.perform(post("/api/central/clientes/atendimentos/"+a.getId()+"/financeiro").header("Authorization",token("CENTRAL")))
      .andExpect(status().isOk()).andExpect(jsonPath("$.ticketFinanceiroId").isNumber());
    entityManager.flush();
    Number ticket=(Number)entityManager.createNativeQuery("SELECT id FROM nexora.nexo_tickets_financeiros WHERE atendimento_id=:id").setParameter("id",a.getId()).getSingleResult();
    assertEquals(1L,((Number)entityManager.createNativeQuery("SELECT count(*) FROM nexora.nexo_tickets_financeiros WHERE atendimento_id=:id").setParameter("id",a.getId()).getSingleResult()).longValue());
    mvc.perform(post("/api/financeiro/tickets/"+ticket+"/mensagens").header("Authorization",token("FINANCEIRO")).contentType("application/json")
      .content("{\"mensagem\":\"Pagamento conferido pela equipe.\",\"chave\":\""+UUID.randomUUID()+"\"}"))
      .andExpect(status().isOk());
    mvc.perform(get("/api/cliente/atendimentos").header("Authorization",token("CLIENTE")))
      .andExpect(status().isOk()).andExpect(jsonPath("$[0].respostaCentral").value("Financeiro: Pagamento conferido pela equipe."));
    mvc.perform(post("/api/central/clientes/atendimentos/"+a.getId()+"/financeiro").header("Authorization",token("CLIENTE"))).andExpect(status().isForbidden());
    assertTrue(((Number)entityManager.createNativeQuery("SELECT count(*) FROM nexora.nexo_logs_auditoria WHERE entidade='FINANCEIRO_TICKETS_MENSAGENS'").getSingleResult()).longValue()>0);
  }
  @Test void situacaoDoColaboradorBloqueiaEReativaJwtJaEmitido() throws Exception {
    Long id=setores.findAllByUsuarioId(users.get("CENTRAL").getId()).getFirst().getId();String antigo=token("CENTRAL");
    for(String situacao:List.of("AFASTADO","ATIVO","INATIVO")){
      mvc.perform(patch("/api/adm/colaboradores/"+id+"/situacao").header("Authorization",token("ADM")).contentType("application/json").content("{\"situacao\":\""+situacao+"\"}"))
        .andExpect(status().isOk());
      entityManager.flush();entityManager.clear();
      mvc.perform(get("/api/perfil").header("Authorization",antigo)).andExpect(status().is("ATIVO".equals(situacao)?200:401));
    }
    mvc.perform(patch("/api/adm/colaboradores/"+id+"/situacao").header("Authorization",token("OPERACIONAL")).contentType("application/json").content("{\"situacao\":\"ATIVO\"}")).andExpect(status().isForbidden());
  }
  @Test void exclusaoDefinitivaPreservaPagamentosAuditoriaEOutrosColaboradores() throws Exception {
    var c=pagarContratacaoIntegrada();var autor=users.get("CENTRAL");Long setor=setores.findAllByUsuarioId(autor.getId()).getFirst().getId();
    var a=atendimento("CLIENTE","DUVIDA");eventos.save(new AtendimentoEvento(a.getId(),autor.getId(),"RESPOSTA","Mensagem do colaborador a excluir"));
    oficios.save(new Oficio(autor.getId(),"CENTRAL","FINANCEIRO","Teste","Mensagem",null,null,null));
    entityManager.persist(new com.nexora.backend.administrativo.auditoria.Auditoria(autor.getId(),"ENVIAR","TESTE",a.getId(),null,"Registro preservado"));entityManager.flush();
    Long pagamentos=entityManager.createQuery("select count(l) from LancamentoFinanceiro l",Long.class).getSingleResult();String antigo=token("CENTRAL");
    mvc.perform(delete("/api/adm/colaboradores/"+setor).header("Authorization",token("OPERACIONAL"))).andExpect(status().isForbidden());
    mvc.perform(delete("/api/adm/colaboradores/"+setor).header("Authorization",token("ADM"))).andExpect(status().isNoContent());
    entityManager.flush();entityManager.clear();
    assertTrue(usuarios.findById(autor.getId()).isEmpty());assertTrue(setores.findById(setor).isEmpty());
    assertTrue(usuarios.findById(users.get("FINANCEIRO").getId()).isPresent());assertTrue(atendimentos.findById(a.getId()).isPresent());
    assertEquals(pagamentos,entityManager.createQuery("select count(l) from LancamentoFinanceiro l",Long.class).getSingleResult());
    assertEquals(1L,((Number)entityManager.createNativeQuery("SELECT count(*) FROM nexora.nexo_logs_auditoria WHERE usuario_id=:u AND valor_novo='Registro preservado'").setParameter("u",autor.getId()).getSingleResult()).longValue());
    assertEquals(0L,((Number)entityManager.createNativeQuery("SELECT count(*) FROM nexora.nexo_oficios WHERE remetente_usuario_id=:u").setParameter("u",autor.getId()).getSingleResult()).longValue());
    mvc.perform(get("/api/perfil").header("Authorization",antigo)).andExpect(status().isUnauthorized());
  }
  @Test void auditoriaNaoPossuiRotasDeEdicaoOuExclusao() throws Exception {
    mvc.perform(delete("/api/adm/auditoria/1").header("Authorization",token("ADM"))).andExpect(status().isNotFound());
    mvc.perform(put("/api/adm/auditoria/1").header("Authorization",token("ADM")).contentType("application/json").content("{}")).andExpect(status().isNotFound());
    mvc.perform(get("/api/adm/auditoria").header("Authorization",token("CENTRAL"))).andExpect(status().isForbidden());
  }

  @ParameterizedTest
  @org.junit.jupiter.params.provider.ValueSource(strings={"REBOQUE","ROUBO","ACIDENTE","CARGA","ERRO_ROTA","OUTROS"})
  void motoristaEnviaSolicitacaoPorMultipartECentralRecebeEResponde(String tipo) throws Exception {
    mvc.perform(multipart("/api/motorista/atendimentos").param("tipo",tipo).param("assunto","Mensagem "+tipo).param("descricao","Solicitação de teste para a Central").header("Authorization",token("MOTORISTA")))
      .andExpect(status().isCreated());
    entityManager.flush();var a=atendimentos.findByUsuarioIdOrderByCriadoEmDesc(users.get("MOTORISTA").getId()).getFirst();
    mvc.perform(get("/api/central/motoristas/atendimentos").header("Authorization",token("CENTRAL")))
      .andExpect(status().isOk()).andExpect(jsonPath("$[0].id").value(a.getId().intValue())).andExpect(jsonPath("$[0].tipo").value(tipo));
    mvc.perform(post("/api/central/motoristas/atendimentos/"+a.getId()+"/respostas").header("Authorization",token("CENTRAL")).contentType("application/json").content("{\"mensagem\":\"Solicitação recebida pela Central\"}"))
      .andExpect(status().isOk());
    mvc.perform(get("/api/motorista/atendimentos").header("Authorization",token("MOTORISTA")))
      .andExpect(status().isOk()).andExpect(jsonPath("$[0].respostaCentral").value("Solicitação recebida pela Central"));
  }

  @Test void encaminharReboqueEnviaDiretoAoOperacionalSemDuplicar() throws Exception {
    var a=atendimento("MOTORISTA","ACIDENTE");
    for(int i=0;i<2;i++)mvc.perform(post("/api/central/ocorrencias/"+a.getId()+"/encaminhar-reboque").header("Authorization",token("CENTRAL")))
      .andExpect(status().isOk()).andExpect(jsonPath("$.tipo").value("REBOQUE")).andExpect(jsonPath("$.encaminhadaOperacional").value(true));
    entityManager.flush();var operacionais=atendimentos.findAll().stream().filter(x->"OCORRENCIA_OPERACIONAL".equals(x.getTipo())).toList();
    assertEquals(1,operacionais.size());assertEquals(2,eventos.findByAtendimentoIdOrderByCriadoEmAscIdAsc(a.getId()).size());
    mvc.perform(get("/api/operacional/ocorrencias").header("Authorization",token("OPERACIONAL")))
      .andExpect(status().isOk()).andExpect(jsonPath("$[0].tipo").value("REBOQUE"));
    var op=operacionais.getFirst();
    for(int i=0;i<2;i++)mvc.perform(patch("/api/operacional/ocorrencias/"+op.getId()+"/status").header("Authorization",token("OPERACIONAL")).contentType("application/json").content("{\"status\":\"CRITICO\"}"))
      .andExpect(status().isOk());
    var acompanhamento=ocorrencias.buscar(a.getId());assertEquals("CRITICO",acompanhamento.status());
    assertEquals(1L,acompanhamento.historico().stream().filter(h->"STATUS".equals(h.atualizacao())).count());
    assertEquals(1L,eventos.findByAtendimentoIdOrderByCriadoEmAscIdAsc(op.getId()).stream().filter(e->"STATUS".equals(e.getAcao())).count());
  }
  @Test void statusSemAlteracaoNaoGeraHistoricoERegistrosAntigosSaoPreservados() throws Exception {
    var a=atendimento("MOTORISTA","REBOQUE");
    for(int i=0;i<2;i++)mvc.perform(patch("/api/central/ocorrencias/"+a.getId()+"/status").header("Authorization",token("CENTRAL")).contentType("application/json").content("{\"status\":\"EM_ANDAMENTO\"}"))
      .andExpect(status().isOk());
    assertTrue(eventos.findByAtendimentoIdOrderByCriadoEmAscIdAsc(a.getId()).isEmpty());
    eventos.save(new AtendimentoEvento(a.getId(),users.get("CENTRAL").getId(),"STATUS","EM_ANDAMENTO → EM_ANDAMENTO"));
    entityManager.flush();assertTrue(ocorrencias.buscar(a.getId()).historico().isEmpty());
    assertEquals(1,eventos.findByAtendimentoIdOrderByCriadoEmAscIdAsc(a.getId()).size());
  }

  @Test void aprovacaoLiberaPagamentoClienteConfirmaEFinanceiroRecebeSemDuplicar() throws Exception {
    var c=criarContratacao();String pedido="/api/cliente/contratacoes/"+c.getId()+"/pagamento-simulado";
    String corpo="{\"contratacaoId\":"+c.getId()+",\"decisao\":\"APROVAR\",\"valor\":379.90}";
    mvc.perform(post("/api/financeiro/aprovar-e-liberar").header("Authorization",token("CLIENTE")).contentType("application/json").content(corpo)).andExpect(status().isForbidden());
    for(int i=0;i<2;i++)mvc.perform(post("/api/financeiro/aprovar-e-liberar").header("Authorization",token("FINANCEIRO")).contentType("application/json").content(corpo))
      .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("AGUARDANDO_PAGAMENTO"));
    mvc.perform(get(pedido).header("Authorization",token("CLIENTE"))).andExpect(status().isOk()).andExpect(jsonPath("$.valor").value(379.90)).andExpect(jsonPath("$.pagamentoConfirmadoEm").isEmpty());
    mvc.perform(get("/api/notificacoes").header("Authorization",token("CLIENTE"))).andExpect(status().isOk()).andExpect(jsonPath("$.naoLidas").value(1)).andExpect(jsonPath("$.itens[0].titulo").value("Pagamento disponível"));
    for(int i=0;i<2;i++)mvc.perform(post(pedido).header("Authorization",token("CLIENTE"))).andExpect(status().isOk()).andExpect(jsonPath("$.status").value("PAGAMENTO_CONFIRMADO"));
    mvc.perform(get("/api/financeiro/contratacoes").header("Authorization",token("FINANCEIRO"))).andExpect(status().isOk()).andExpect(jsonPath("$[0].pagamentoSimulado").value(true)).andExpect(jsonPath("$[0].pagamentoConfirmadoEm").isString());
    mvc.perform(get("/api/notificacoes").header("Authorization",token("FINANCEIRO"))).andExpect(status().isOk()).andExpect(jsonPath("$.naoLidas").value(1)).andExpect(jsonPath("$.itens[0].titulo").value("Pagamento confirmado · simulação"));
    assertEquals(1L,entityManager.createQuery("select count(l) from LancamentoFinanceiro l",Long.class).getSingleResult());
  }
  @Test void notificacoesSaoPrivadasEDeduplicadasELeituraPersiste() throws Exception {
    var n=context.getBean(com.nexora.backend.notificacoes.NotificacoesService.class);
    Long dono=users.get("CLIENTE").getId();
    for(int i=0;i<2;i++)n.enviar(dono,"EVENTO_TESTE","Aviso privado","Mensagem do Cliente","/PerfilCliente/Pedido");
    var caixa=n.listar(users.get("CLIENTE").getEmail());assertEquals(1,caixa.itens().size());Long id=caixa.itens().getFirst().id();
    mvc.perform(get("/api/notificacoes")).andExpect(status().isUnauthorized());
    mvc.perform(get("/api/notificacoes").header("Authorization",token("MOTORISTA"))).andExpect(status().isOk()).andExpect(jsonPath("$.itens.length()").value(0));
    mvc.perform(patch("/api/notificacoes/"+id+"/lida").header("Authorization",token("MOTORISTA"))).andExpect(status().isNotFound());
    mvc.perform(patch("/api/notificacoes/"+id+"/lida").header("Authorization",token("CLIENTE"))).andExpect(status().isNoContent());
    mvc.perform(get("/api/notificacoes").header("Authorization",token("CLIENTE"))).andExpect(status().isOk()).andExpect(jsonPath("$.naoLidas").value(0)).andExpect(jsonPath("$.itens[0].lidaEm").isString());
    n.enviar(dono,"SEGUNDO","Outro aviso","Mensagem","/PerfilCliente/Central");
    mvc.perform(post("/api/notificacoes/marcar-todas").header("Authorization",token("CLIENTE"))).andExpect(status().isNoContent());
    assertEquals(0,n.listar(users.get("CLIENTE").getEmail()).naoLidas());
  }
  @Test void historicoReembolsoDoClienteMostraSolicitacaoDecisaoEDatas() throws Exception {
    var c=pagarContratacaoIntegrada();String rota="/api/cliente/contratacoes/"+c.getId()+"/estorno";
    mvc.perform(post(rota).header("Authorization",token("CLIENTE")).contentType("application/json").content("{\"motivo\":\"Solicito o reembolso integral de demonstração\"}")).andExpect(status().isOk());
    Long id=estornos.consultarCliente(c.getId(),users.get("CLIENTE").getEmail()).estorno().id();
    mvc.perform(get("/api/cliente/reembolsos").header("Authorization",token("CLIENTE"))).andExpect(status().isOk()).andExpect(jsonPath("$[0].status").value("SOLICITACAO_RECEBIDA")).andExpect(jsonPath("$[0].solicitadoEm").isString()).andExpect(jsonPath("$[0].valor").value(150.50));
    mvc.perform(post("/api/financeiro/estornos/"+id+"/confirmar").header("Authorization",token("FINANCEIRO"))).andExpect(status().isOk());
    mvc.perform(get("/api/cliente/reembolsos").header("Authorization",token("CLIENTE"))).andExpect(status().isOk()).andExpect(jsonPath("$[0].status").value("ESTORNO_CONFIRMADO")).andExpect(jsonPath("$[0].decididoEm").isString()).andExpect(jsonPath("$[0].historico.length()").value(2));
    assertTrue(context.getBean(com.nexora.backend.notificacoes.NotificacoesService.class).listar(users.get("CLIENTE").getEmail()).itens().stream().anyMatch(n->n.titulo().equals("Atualização do reembolso")));
    mvc.perform(get("/api/cliente/reembolsos").header("Authorization",token("MOTORISTA"))).andExpect(status().isForbidden());
  }
  @Test void sinoCentralRecebeMensagemESinoOperacionalRecebeEncaminhamento() throws Exception {
    mvc.perform(multipart("/api/motorista/atendimentos").param("tipo","ACIDENTE").param("assunto","Aviso da viagem").param("descricao","Preciso de apoio da Central").header("Authorization",token("MOTORISTA"))).andExpect(status().isCreated());
    mvc.perform(get("/api/notificacoes").header("Authorization",token("CENTRAL"))).andExpect(status().isOk()).andExpect(jsonPath("$.naoLidas").value(1));
    Long id=atendimentos.findByUsuarioIdOrderByCriadoEmDesc(users.get("MOTORISTA").getId()).getFirst().getId();
    mvc.perform(post("/api/central/ocorrencias/"+id+"/encaminhar-reboque").header("Authorization",token("CENTRAL"))).andExpect(status().isOk());
    mvc.perform(get("/api/notificacoes").header("Authorization",token("OPERACIONAL"))).andExpect(status().isOk()).andExpect(jsonPath("$.naoLidas").value(1));
    mvc.perform(post("/api/central/motoristas/atendimentos/"+id+"/respostas").header("Authorization",token("CENTRAL")).contentType("application/json").content("{\"mensagem\":\"Equipe acionada\"}")).andExpect(status().isOk());
    mvc.perform(get("/api/notificacoes").header("Authorization",token("MOTORISTA"))).andExpect(status().isOk()).andExpect(jsonPath("$.naoLidas").value(1));
  }
  @Test void clienteNaoVeHistoricoDeReembolsoDeOutroCliente() throws Exception {
    var c=pagarContratacaoIntegrada();
    estornos.solicitar(c.getId(),users.get("CLIENTE").getEmail(),new com.nexora.backend.financeiro.estornos.EstornoService.Solicitar("Solicitação de reembolso do titular original"));
    var u=new UsuarioAuth();u.setNome("Outro Cliente");u.setEmail("outro-historico@test.invalid");u.setTipoUsuario("CLIENTE");u.setAtivo(true);u.setBloqueado(false);u.setSenhaHash("teste");u.setTentativasLogin(0);u=usuarios.save(u);
    var outro=new Cliente();outro.setUsuarioId(u.getId());outro.setCpf("77788899900");outro.setTelefone("21999990000");clientes.save(outro);
    String tokenOutro="Bearer "+jwt.gerarToken(u);
    mvc.perform(get("/api/cliente/reembolsos?clienteId="+c.getClienteId()).header("Authorization",tokenOutro)).andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(0));
    mvc.perform(get("/api/notificacoes").header("Authorization",tokenOutro)).andExpect(status().isOk()).andExpect(jsonPath("$.itens.length()").value(0));
  }  @Test void pedidoNovoCriadoPeloClientePercorreAprovacaoPagamentoENotificacoes() throws Exception {
    String dados="""
      {"origemCep":"25000000","origemLogradouro":"Rua da Coleta","origemNumero":"10","origemBairro":"Centro","origemCidade":"Duque de Caxias","origemUf":"RJ","destinoCep":"20000000","destinoLogradouro":"Rua da Entrega","destinoNumero":"20","destinoBairro":"Centro","destinoCidade":"Rio de Janeiro","destinoUf":"RJ","tipoCarga":"PERECIVEL","descricaoCarga":"Alimentos","pesoTotal":1000,"quantidadeVolumes":10,"dataDesejada":"%s","periodoPreferencial":"MANHA"}
      """.formatted(LocalDate.now().plusDays(2));
    mvc.perform(post("/api/cliente/contratacoes").header("Authorization",token("CLIENTE")).contentType("application/json").content(dados))
      .andExpect(status().isCreated()).andExpect(jsonPath("$.status").value("SOLICITADO"));
    Long id=contratacoes.findAll().getFirst().getId();
    mvc.perform(get("/api/notificacoes").header("Authorization",token("FINANCEIRO"))).andExpect(status().isOk()).andExpect(jsonPath("$.itens[0].titulo").value("Pedido aguardando aprovação"));
    mvc.perform(post("/api/financeiro/aprovar-e-liberar").header("Authorization",token("FINANCEIRO")).contentType("application/json").content("{\"contratacaoId\":"+id+",\"decisao\":\"APROVAR\",\"valor\":250.75}"))
      .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("AGUARDANDO_PAGAMENTO"));
    mvc.perform(post("/api/cliente/contratacoes/"+id+"/pagamento-simulado").header("Authorization",token("CLIENTE")))
      .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("PAGAMENTO_CONFIRMADO"));
    mvc.perform(get("/api/financeiro/contratacoes").header("Authorization",token("FINANCEIRO"))).andExpect(status().isOk()).andExpect(jsonPath("$[0].pagamentoSimulado").value(true)).andExpect(jsonPath("$[0].valor").value(250.75));
  }
  @Test void historicoIncluiConversaDeReembolsoSemInventarTransacao() throws Exception {
    var a=new Atendimento();a.setUsuarioId(users.get("CLIENTE").getId());a.setTipo("FINANCEIRO");
    a.setAssunto("Reembolso");a.setDescricao("Produtos chegaram quebrados, solicito estorno.");a.setStatus("RESPONDIDO");
    a.setCriadoEm(LocalDateTime.now());a.setAtualizadoEm(LocalDateTime.now());a=atendimentos.saveAndFlush(a);
    eventos.saveAndFlush(new AtendimentoEvento(a.getId(),users.get("FINANCEIRO").getId(),"RESPOSTA","Financeiro: Reembolso confirmado em três dias úteis."));
    mvc.perform(get("/api/cliente/reembolsos/atendimentos").header("Authorization",token("CLIENTE")))
      .andExpect(status().isOk()).andExpect(jsonPath("$[0].id").value(a.getId()))
      .andExpect(jsonPath("$[0].mensagens[0].observacao").value("Financeiro: Reembolso confirmado em três dias úteis."))
      .andExpect(jsonPath("$[0].mensagens[0].data").isString());
    mvc.perform(get("/api/cliente/reembolsos").header("Authorization",token("CLIENTE")))
      .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(0));
    var outro=criar("OUTRO_CLIENTE");outro.setTipoUsuario("CLIENTE");usuarios.saveAndFlush(outro);var cliente=new Cliente();cliente.setUsuarioId(outro.getId());cliente.setCpf("22233344455");cliente.setTelefone("21999990000");clientes.saveAndFlush(cliente);
    mvc.perform(get("/api/cliente/reembolsos/atendimentos?usuarioId="+a.getUsuarioId()).header("Authorization","Bearer "+jwt.gerarToken(outro)))
      .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(0));
    mvc.perform(get("/api/cliente/reembolsos/atendimentos").header("Authorization",token("MOTORISTA"))).andExpect(status().isForbidden());
  }

  UsuarioAuth socorrista(String sufixo,String cpf) {
    var u=criar(sufixo);u.setTipoUsuario("MOTORISTA");u=usuarios.saveAndFlush(u);
    var m=new Motorista();m.setUsuarioId(u.getId());m.setCpf(cpf);m.setCnh("cnh-"+sufixo);m.setTelefone("21999990000");motoristas.saveAndFlush(m);return u;
  }
  @Test void reboqueTemPublicacaoHabilitacaoAceiteExclusivoAndamentoERetorno() throws Exception {
    long contratosAntes=contratacoes.count();var a=atendimento("MOTORISTA","ACIDENTE");
    mvc.perform(post("/api/central/ocorrencias/"+a.getId()+"/encaminhar-reboque").header("Authorization",token("CENTRAL"))).andExpect(status().isOk());
    var op=atendimentos.findAll().stream().filter(x->"OCORRENCIA_OPERACIONAL".equals(x.getTipo())).findFirst().orElseThrow();
    var um=socorrista("SOCORRISTA1","11122233344");var dois=socorrista("SOCORRISTA2","22233344455");
    String t1="Bearer "+jwt.gerarToken(um),t2="Bearer "+jwt.gerarToken(dois);
    String base="/api/operacional/ocorrencias/"+op.getId()+"/reboque-servico";
    for(int i=0;i<2;i++)mvc.perform(post(base).header("Authorization",token("OPERACIONAL"))).andExpect(status().isOk()).andExpect(jsonPath("$.tipoServico").value("REBOQUE"));
    mvc.perform(get("/api/motorista/reboques").header("Authorization",t1)).andExpect(status().isOk()).andExpect(jsonPath("$.habilitado").value(false)).andExpect(jsonPath("$.disponiveis.length()").value(0));
    var chamados=context.getBean(com.nexora.backend.reboque.ChamadoReboqueService.class);Long chamado=chamados.consultarOperacional(op.getId()).chamado().id();
    mvc.perform(post("/api/motorista/reboques/"+chamado+"/aceitar").header("Authorization",t1)).andExpect(status().isConflict());
    for(var u:List.of(um,dois,users.get("MOTORISTA"))){Long m=motoristas.findByUsuarioId(u.getId()).orElseThrow().getId();
      mvc.perform(patch("/api/operacional/motoristas/"+m+"/habilitacao-reboque").header("Authorization",token("OPERACIONAL")).contentType("application/json").content("{\"habilitado\":true}")).andExpect(status().isOk());}
    mvc.perform(get("/api/motorista/reboques").header("Authorization",t1)).andExpect(status().isOk()).andExpect(jsonPath("$.disponiveis.length()").value(1));
    mvc.perform(get("/api/motorista/reboques").header("Authorization",token("MOTORISTA"))).andExpect(status().isOk()).andExpect(jsonPath("$.disponiveis.length()").value(0));
    mvc.perform(post("/api/motorista/reboques/"+chamado+"/aceitar").header("Authorization",token("MOTORISTA"))).andExpect(status().isConflict());
    for(int i=0;i<2;i++)mvc.perform(post("/api/motorista/reboques/"+chamado+"/aceitar").header("Authorization",t1)).andExpect(status().isOk()).andExpect(jsonPath("$.status").value("ACEITO"));
    mvc.perform(post("/api/motorista/reboques/"+chamado+"/aceitar").header("Authorization",t2)).andExpect(status().isConflict());
    mvc.perform(get("/api/motorista/reboques").header("Authorization",t2)).andExpect(status().isOk()).andExpect(jsonPath("$.disponiveis.length()").value(0)).andExpect(jsonPath("$.meus.length()").value(0));
    mvc.perform(get("/api/motorista/atendimentos/"+a.getId()+"/reboque-servico").header("Authorization",t2)).andExpect(status().isNotFound());
    mvc.perform(post("/api/motorista/reboques/"+chamado+"/iniciar").header("Authorization",t2)).andExpect(status().isNotFound());
    mvc.perform(post("/api/motorista/reboques/"+chamado+"/concluir").header("Authorization",t1)).andExpect(status().isConflict());
    for(String acao:List.of("iniciar","iniciar","concluir","concluir"))mvc.perform(post("/api/motorista/reboques/"+chamado+"/"+acao).header("Authorization",t1)).andExpect(status().isOk());
    mvc.perform(get("/api/central/ocorrencias/"+a.getId()+"/reboque-servico").header("Authorization",token("CENTRAL"))).andExpect(status().isOk()).andExpect(jsonPath("$.chamado.status").value("CONCLUIDO")).andExpect(jsonPath("$.chamado.motoristaNome").value("SOCORRISTA1")).andExpect(jsonPath("$.chamado.concluidoEm").isString());
    mvc.perform(get("/api/motorista/atendimentos/"+a.getId()+"/reboque-servico").header("Authorization",token("MOTORISTA"))).andExpect(status().isOk()).andExpect(jsonPath("$.chamado.status").value("CONCLUIDO"));
    assertEquals("RESOLVIDO",ocorrencias.buscar(a.getId()).status());assertEquals(contratosAntes,contratacoes.count());
    assertEquals(1L,eventos.findByAtendimentoIdOrderByCriadoEmAscIdAsc(a.getId()).stream().filter(e->"REBOQUE_CONCLUIDO".equals(e.getAcao())).count());
    mvc.perform(get("/api/motorista/reboques").header("Authorization",token("CLIENTE"))).andExpect(status().isForbidden());
    mvc.perform(post(base).header("Authorization",token("MOTORISTA"))).andExpect(status().isForbidden());
    mvc.perform(get("/api/notificacoes").header("Authorization",t1)).andExpect(status().isOk()).andExpect(jsonPath("$.itens[0].titulo").value("Novo serviço de reboque"));
    assertTrue(context.getBean(com.nexora.backend.notificacoes.NotificacoesService.class).listar(users.get("MOTORISTA").getEmail()).itens().stream().anyMatch(n->n.titulo().equals("Serviço de reboque concluído")));
  }

  void liberarProximaLeituraDeGps(String chave){
    entityManager.flush();entityManager.createQuery("update RotaMonitorada r set r.avaliadoEm=:tempo where r.id=:id").setParameter("tempo",LocalDateTime.now().minusSeconds(6)).setParameter("id",chave).executeUpdate();entityManager.clear();
  }
  @Test void gpsSincronizadoEAlertaExigemTrajetoDuasLeiturasConfiaveisEViagemEmCurso() throws Exception {
    var s=viagemAtivaNova();String rota="/api/motorista/rotas-planejadas/CARGA/"+s.getId();
    mvc.perform(put(rota).header("Authorization",token("MOTORISTA")).contentType("application/json").content("{\"pontos\":[{\"latitude\":0,\"longitude\":0},{\"latitude\":0,\"longitude\":0.02}]}"))
      .andExpect(status().isOk()).andExpect(jsonPath("$.pontos.length()").value(2));
    String fora="{\"latitude\":0.01,\"longitude\":0.01,\"velocidade\":25,\"precisaoMetros\":10,\"servicoId\":"+s.getId()+"}";
    mvc.perform(post("/api/rastreamento/motorista/atualizar").header("Authorization",token("MOTORISTA")).contentType("application/json").content(fora)).andExpect(status().isOk()).andExpect(jsonPath("$.rota.foraRota").value(false));
    for(String marco:List.of("CHEGADA_ORIGEM","SAIDA_ORIGEM"))mvc.perform(post("/api/motorista/viagens/"+s.getId()+"/marcos/"+marco).header("Authorization",token("MOTORISTA"))).andExpect(status().isOk());
    mvc.perform(post("/api/rastreamento/motorista/atualizar").header("Authorization",token("MOTORISTA")).contentType("application/json").content(fora.replace("precisaoMetros\":10","precisaoMetros\":900"))).andExpect(status().isOk()).andExpect(jsonPath("$.rota.foraRota").value(false));
    mvc.perform(post("/api/rastreamento/motorista/atualizar").header("Authorization",token("MOTORISTA")).contentType("application/json").content(fora)).andExpect(status().isOk()).andExpect(jsonPath("$.rota.foraRota").value(false));
    liberarProximaLeituraDeGps("CARGA:"+s.getId());
    mvc.perform(post("/api/rastreamento/motorista/atualizar").header("Authorization",token("MOTORISTA")).contentType("application/json").content(fora)).andExpect(status().isOk()).andExpect(jsonPath("$.rota.foraRota").value(true));
    mvc.perform(get("/api/operacional/monitoramento").header("Authorization",token("OPERACIONAL"))).andExpect(status().isOk()).andExpect(jsonPath("$[0].latitude").value(0.01)).andExpect(jsonPath("$[0].longitude").value(0.01)).andExpect(jsonPath("$[0].rota.foraRota").value(true)).andExpect(jsonPath("$[0].rota.pontos.length()").value(2));
    liberarProximaLeituraDeGps("CARGA:"+s.getId());
    mvc.perform(post("/api/rastreamento/motorista/atualizar").header("Authorization",token("MOTORISTA")).contentType("application/json").content(fora.replace("latitude\":0.01","latitude\":0"))).andExpect(status().isOk()).andExpect(jsonPath("$.rota.foraRota").value(false));
    mvc.perform(put(rota).header("Authorization",token("MOTORISTA")).contentType("application/json").content("{\"pontos\":[{\"latitude\":0,\"longitude\":0},{\"latitude\":1,\"longitude\":1}]}" )).andExpect(status().isConflict());
    mvc.perform(get(rota).header("Authorization",token("CLIENTE"))).andExpect(status().isForbidden());
    assertEquals(1L,context.getBean(com.nexora.backend.notificacoes.NotificacoesService.class).listar(users.get("MOTORISTA").getEmail()).itens().stream().filter(n->n.titulo().contains("desvio da rota")).count());
  }
  @Test void gpsDoReboquePertenceAoResponsavelEDesapareceAoConcluir() throws Exception {
    var a=atendimento("MOTORISTA","REBOQUE");ocorrencias.encaminhar(a.getId(),true,users.get("CENTRAL").getEmail());
    var op=atendimentos.findAll().stream().filter(x->"OCORRENCIA_OPERACIONAL".equals(x.getTipo())).findFirst().orElseThrow();
    var chamados=context.getBean(com.nexora.backend.reboque.ChamadoReboqueService.class);var u=socorrista("SOCORRO_GPS","55566677788");
    chamados.habilitar(motoristas.findByUsuarioId(u.getId()).orElseThrow().getId(),true);var c=chamados.publicar(op.getId(),users.get("OPERACIONAL").getEmail());chamados.aceitar(c.id(),u.getEmail());
    String t="Bearer "+jwt.gerarToken(u),gps="/api/motorista/reboques/"+c.id()+"/localizacao";
    mvc.perform(post(gps).header("Authorization",token("MOTORISTA")).contentType("application/json").content("{\"latitude\":-22.7,\"longitude\":-43.3,\"velocidade\":20,\"precisaoMetros\":12}")).andExpect(status().isNotFound());
    mvc.perform(post(gps).header("Authorization",t).contentType("application/json").content("{\"latitude\":-22.7,\"longitude\":-43.3,\"velocidade\":20,\"precisaoMetros\":12}")).andExpect(status().isOk()).andExpect(jsonPath("$.latitude").value(-22.7));
    mvc.perform(get("/api/operacional/reboques/monitoramento").header("Authorization",token("OPERACIONAL"))).andExpect(status().isOk()).andExpect(jsonPath("$[0].latitude").value(-22.7)).andExpect(jsonPath("$[0].longitude").value(-43.3)).andExpect(jsonPath("$[0].localizacaoRecente").value(true));
    chamados.andamento(c.id(),u.getEmail(),false);chamados.andamento(c.id(),u.getEmail(),true);
    mvc.perform(post(gps).header("Authorization",t).contentType("application/json").content("{\"latitude\":-22.7,\"longitude\":-43.3,\"precisaoMetros\":12}")).andExpect(status().isConflict());
    mvc.perform(get("/api/operacional/reboques/monitoramento").header("Authorization",token("OPERACIONAL"))).andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(0));
  }

  @Test void painelReboqueMostraSolicitacaoAntesDaPublicacaoESemDuplicarDepois() throws Exception {
    var a=atendimento("MOTORISTA","ACIDENTE");ocorrencias.encaminhar(a.getId(),true,users.get("CENTRAL").getEmail());
    var op=atendimentos.findAll().stream().filter(x->"OCORRENCIA_OPERACIONAL".equals(x.getTipo())).findFirst().orElseThrow();
    mvc.perform(get("/api/operacional/solicitacoes-reboque").header("Authorization",token("OPERACIONAL"))).andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(1)).andExpect(jsonPath("$[0].id").isEmpty()).andExpect(jsonPath("$[0].ocorrenciaId").value(op.getId())).andExpect(jsonPath("$[0].status").value("AGUARDANDO_DISPONIBILIZACAO"));
    assertEquals(0L,context.getBean(com.nexora.backend.reboque.ChamadoReboqueRepository.class).count());
    context.getBean(com.nexora.backend.reboque.ChamadoReboqueService.class).publicar(op.getId(),users.get("OPERACIONAL").getEmail());
    mvc.perform(get("/api/operacional/solicitacoes-reboque").header("Authorization",token("OPERACIONAL"))).andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(1)).andExpect(jsonPath("$[0].id").isNumber()).andExpect(jsonPath("$[0].status").value("DISPONIVEL"));
    mvc.perform(get("/api/operacional/solicitacoes-reboque").header("Authorization",token("MOTORISTA"))).andExpect(status().isForbidden());
  }

  @Test void painelReboqueExibeNomeDaRegiaoEmVezDeCoordenadas() throws Exception {
    var viagem=viagemAtivaNova();var gps=new RastreamentoRequest();gps.setServicoId(viagem.getId());gps.setLatitude(-22.71693);gps.setLongitude(-43.31618);tracking.atualizarPosicao(users.get("MOTORISTA").getId(),gps);
    var a=atendimento("MOTORISTA","REBOQUE");ocorrencias.encaminhar(a.getId(),true,users.get("CENTRAL").getEmail());
    mvc.perform(get("/api/operacional/solicitacoes-reboque").header("Authorization",token("OPERACIONAL"))).andExpect(status().isOk()).andExpect(jsonPath("$[0].localizacao").value("Duque de Caxias - RJ"));
    mvc.perform(get("/api/operacional/ocorrencias").header("Authorization",token("OPERACIONAL"))).andExpect(status().isOk()).andExpect(jsonPath("$[0].localizacao").value("Duque de Caxias - RJ"));
  }

  @Test void viagemIniciadaSemCoordenadasPermiteDefinirDestinoUmaVez() throws Exception {
    var s=viagemAtivaNova();String base="/api/motorista/viagens/"+s.getId();
    for(String m:List.of("CHEGADA_ORIGEM","SAIDA_ORIGEM"))mvc.perform(post(base+"/marcos/"+m).header("Authorization",token("MOTORISTA"))).andExpect(status().isOk());
    String ponto="{\"latitude\":-22.72,\"longitude\":-43.32}";
    for(int i=0;i<2;i++)mvc.perform(put(base+"/destino").header("Authorization",token("MOTORISTA")).contentType("application/json").content(ponto)).andExpect(status().isOk()).andExpect(jsonPath("$.destinoPonto.latitude").value(-22.72));
    mvc.perform(put(base+"/destino").header("Authorization",token("MOTORISTA")).contentType("application/json").content("{\"latitude\":-23,\"longitude\":-44}")).andExpect(status().isConflict());
    mvc.perform(put(base+"/destino").header("Authorization",token("CLIENTE")).contentType("application/json").content(ponto)).andExpect(status().isForbidden());
    mvc.perform(get(base+"/acompanhamento").header("Authorization",token("MOTORISTA"))).andExpect(status().isOk()).andExpect(jsonPath("$.destinoPonto.longitude").value(-43.32));
  }

  @Test void coletaEEntregaSaoLocalizadasAutomaticamenteEPersistidasSemCliques() throws Exception {
    var s=viagemAtivaNova();for(String m:List.of("CHEGADA_ORIGEM","SAIDA_ORIGEM"))mvc.perform(post("/api/motorista/viagens/"+s.getId()+"/marcos/"+m).header("Authorization",token("MOTORISTA"))).andExpect(status().isOk());
    when(geocodificador.localizar(any())).thenReturn(new com.nexora.backend.rastreamento.GeocodificacaoEnderecoService.Ponto(-22.71,-43.31),new com.nexora.backend.rastreamento.GeocodificacaoEnderecoService.Ponto(-22.72,-43.32));
    for(int i=0;i<2;i++)mvc.perform(post("/api/motorista/viagens/"+s.getId()+"/pontos-automaticos").header("Authorization",token("MOTORISTA"))).andExpect(status().isOk()).andExpect(jsonPath("$.pontos.origemLatitude").value(-22.71)).andExpect(jsonPath("$.pontos.destinoLatitude").value(-22.72));
    verify(geocodificador,times(2)).localizar(any());
    mvc.perform(get("/api/motorista/viagens/"+s.getId()+"/acompanhamento").header("Authorization",token("MOTORISTA"))).andExpect(status().isOk()).andExpect(jsonPath("$.pontos.destinoLongitude").value(-43.32));
    mvc.perform(post("/api/motorista/viagens/"+s.getId()+"/pontos-automaticos").header("Authorization",token("CLIENTE"))).andExpect(status().isForbidden());
  }
  @Test void enderecoNaoEncontradoNaoGeraMarcadorInventado() throws Exception {
    var s=viagemAtivaNova();when(geocodificador.localizar(any())).thenThrow(new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.UNPROCESSABLE_CONTENT,"Endereço não localizado"));
    mvc.perform(post("/api/motorista/viagens/"+s.getId()+"/pontos-automaticos").header("Authorization",token("MOTORISTA"))).andExpect(status().isUnprocessableContent());
    mvc.perform(get("/api/motorista/viagens/"+s.getId()+"/acompanhamento").header("Authorization",token("MOTORISTA"))).andExpect(status().isOk()).andExpect(jsonPath("$.pontos").isEmpty());
  }

  @Test void auditoriaConsultaSomenteSetoresComFiltrosTotaisEConteudoHistorico() throws Exception {
    var registro=context.getBean(com.nexora.backend.administrativo.auditoria.AuditoriaRegistroService.class);
    for(String perfil:List.of("CENTRAL","FINANCEIRO","OPERACIONAL","CLIENTE","MOTORISTA","ADM"))
      registro.registrar(users.get(perfil).getId(),"REGISTRAR","AUDITORIA_TESTE",77L,null,"{\"dados\":{\"mensagem\":\"Orientação preservada\"},\"resultado\":{\"valor\":250.75,\"status\":\"CONFIRMADO\"}}");
    String base="/api/adm/auditoria";
    mvc.perform(get(base).param("entidade","AUDITORIA_TESTE").header("Authorization",token("ADM")))
      .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(3))
      .andExpect(jsonPath("$[0].dataHora").isString()).andExpect(jsonPath("$[0].usuarioNome").isString())
      .andExpect(jsonPath("$[0].valorNovo").value(org.hamcrest.Matchers.containsString("Orientação preservada")));
    mvc.perform(get(base+"/total").param("entidade","AUDITORIA_TESTE").header("Authorization",token("ADM")))
      .andExpect(status().isOk()).andExpect(content().string("3"));
    mvc.perform(get(base).param("entidade","AUDITORIA_TESTE").param("setor","FINANCEIRO").header("Authorization",token("ADM")))
      .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(1)).andExpect(jsonPath("$[0].setor").value("FINANCEIRO"));
    mvc.perform(get(base+"/total").param("entidade","AUDITORIA_TESTE").param("setor","FINANCEIRO").header("Authorization",token("ADM")))
      .andExpect(status().isOk()).andExpect(content().string("1"));
    mvc.perform(get(base+"/total").param("entidade","AUDITORIA_TESTE").param("acao","EXCLUIR").header("Authorization",token("ADM")))
      .andExpect(status().isOk()).andExpect(content().string("0"));
    mvc.perform(get(base).param("setor","CLIENTE").header("Authorization",token("ADM"))).andExpect(status().isBadRequest());
    mvc.perform(get(base+"/total").param("setor","ADM").header("Authorization",token("ADM"))).andExpect(status().isBadRequest());
    assertEquals(6L,db.queryForObject("SELECT count(*) FROM nexora.nexo_logs_auditoria WHERE entidade='AUDITORIA_TESTE'",Long.class));
  }
}
