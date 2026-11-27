package com.nexora.backend.financeiro.estornos;
import com.nexora.backend.financeiro.lancamentos.LancamentoFinanceiroService;

import com.nexora.backend.cliente.cadastro.ClienteRepository;
import com.nexora.backend.contratacao.*;
import com.nexora.backend.fluxoservico.EtapaServicoService;
import com.nexora.backend.motorista.servicos.ServicosRepository;
import com.nexora.backend.autenticacao.repository.UsuarioAuthRepository;
import com.nexora.backend.autenticacao.service.UsuarioAuthService;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class EstornoService {
  private final com.nexora.backend.atendimento.AtendimentoRepository atendimentos;
  private final com.nexora.backend.compartilhado.atendimento.AtendimentoEventoRepository eventos;
  private final EstornoRepository repo;
  private final ContratacaoRepository contratacoes;
  private final ClienteRepository clientes;
  private final UsuarioAuthRepository usuarios;
  private final UsuarioAuthService auth;
  private final ServicosRepository servicos;
  private final EtapaServicoService etapas;
  private final LancamentoFinanceiroService lancamentos;
  public EstornoService(EstornoRepository repo,ContratacaoRepository contratacoes,ClienteRepository clientes,
      UsuarioAuthRepository usuarios,UsuarioAuthService auth,ServicosRepository servicos,
      EtapaServicoService etapas,LancamentoFinanceiroService lancamentos,
      com.nexora.backend.atendimento.AtendimentoRepository atendimentos,
      com.nexora.backend.compartilhado.atendimento.AtendimentoEventoRepository eventos) {
    this.atendimentos=atendimentos;this.eventos=eventos;
    this.repo=repo;this.contratacoes=contratacoes;this.clientes=clientes;this.usuarios=usuarios;
    this.auth=auth;this.servicos=servicos;this.etapas=etapas;this.lancamentos=lancamentos;
  }
  public record Solicitar(@NotBlank @Size(min=10,max=1000) String motivo) {}
  public record Rejeitar(@NotBlank @Size(min=10,max=1000) String observacao) {}
  public record Evento(LocalDateTime data,String status,String observacao) {}
  public record Detalhe(Long id,Long clienteId,String clienteNome,String clienteCpf,String clienteEmail,
      String clienteTelefone,boolean clienteAtivo,Long pedidoId,BigDecimal valorSolicitado,
      LocalDateTime dataSolicitacao,String motivoEstorno,String origemPedido,String status,
      List<Evento> historico) {}
  public record Estado(boolean podeSolicitar,String impedimento,Detalhe estorno) {}

  private Long clienteId(String email) {
    var u=auth.buscarPorEmail(email).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND));
    return clientes.findByUsuarioId(u.getId()).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND)).getId();
  }
  private Contratacao propria(Long id,String email,boolean bloquear) {
    Long cliente=clienteId(email);
    return (bloquear?contratacoes.buscarParaAtualizacao(id):contratacoes.findById(id))
        .filter(c->Objects.equals(c.getClienteId(),cliente))
        .orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Contratação não encontrada."));
  }
  private String impedimento(Contratacao c) {
    if(!Boolean.TRUE.equals(c.getPagamentoSimulado())||c.getPagamentoConfirmadoEm()==null||c.getValor()==null)
      return "O estorno fictício exige um pagamento simulado confirmado com valor definido.";
    if(!"PAGAMENTO_CONFIRMADO".equals(c.getStatus())||servicos.existsByContratacaoId(c.getId()))
      return "O estorno só está disponível antes da liberação da Ordem de Serviço.";
    return null;
  }
  @Transactional(readOnly=true)
  public Estado consultarCliente(Long id,String email) {
    var c=propria(id,email,false);var existente=repo.findByContratacaoId(id);
    String motivo=impedimento(c);
    return new Estado(existente.isEmpty()&&motivo==null,motivo,existente.map(this::detalhe).orElse(null));
  }
  @Transactional
  public Detalhe solicitar(Long id,String email,Solicitar request) {
    var c=propria(id,email,true);
    var existente=repo.findByContratacaoId(id);
    if(existente.isPresent())return detalhe(existente.get());
    String motivo=impedimento(c);
    if(motivo!=null)throw new IllegalStateException(motivo);
    etapas.buscarEtapaAtiva(c.getId(),"PAGAMENTO_CONFIRMADO");
    var e=new Estorno();e.contratacaoId=id;e.clienteId=c.getClienteId();e.valor=c.getValor();
    e.motivo=request.motivo().trim();e.status="SOLICITACAO_RECEBIDA";e.solicitadoEm=LocalDateTime.now();
    repo.save(e);c.setEstornoStatus(e.status);c.setAtualizadoEm(e.solicitadoEm);contratacoes.save(c);
    return detalhe(e);
  }
  @Transactional(readOnly=true)
  public List<Detalhe> listar(){return repo.findAllByOrderBySolicitadoEmDesc().stream().map(this::detalhe).toList();}
  @Transactional(readOnly=true)
  public Detalhe consultar(Long id){return detalhe(buscar(id));}
  private Estorno buscar(Long id){return repo.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Estorno não encontrado."));}

  @Transactional
  public Detalhe decidir(Long id,String autor,String observacao,boolean confirmar) {
    Long contratacaoId=repo.buscarContratacaoId(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Estorno não encontrado."));
    var c=contratacoes.buscarParaAtualizacao(contratacaoId).orElseThrow();
    // Relê após adquirir o bloqueio compartilhado com a liberação de OS.
    var e=repo.findByContratacaoId(contratacaoId).orElseThrow();
    if(confirmar&&"ESTORNO_CONFIRMADO".equals(e.status))return detalhe(e);
    if(!confirmar&&"REJEITADO".equals(e.status))return detalhe(e);
    if(!"SOLICITACAO_RECEBIDA".equals(e.status))throw new IllegalStateException("Este estorno já foi analisado.");
    if(confirmar) {
      String motivo=impedimento(c);if(motivo!=null)throw new IllegalStateException(motivo);
      lancamentos.registrarEstorno(c,e.id,autor);
      etapas.consumirEtapa(c.getId(),"PAGAMENTO_CONFIRMADO");
      etapas.criarEtapa(c.getId(),"ESTORNO_CONFIRMADO");
    }
    e.status=confirmar?"ESTORNO_CONFIRMADO":"REJEITADO";
    e.decididoEm=LocalDateTime.now();e.decididoPor=autor;e.observacaoFinanceiro=observacao;
    repo.save(e);c.setEstornoStatus(e.status);c.setAtualizadoEm(e.decididoEm);contratacoes.save(c);
    return detalhe(e);
  }
  private Detalhe detalhe(Estorno e) {
    var cliente=clientes.findById(e.clienteId).orElseThrow();
    var usuario=usuarios.findById(cliente.getUsuarioId()).orElseThrow();
    var c=contratacoes.findById(e.contratacaoId).orElseThrow();
    var historico=new ArrayList<Evento>();
    historico.add(new Evento(e.solicitadoEm,"SOLICITACAO_RECEBIDA",e.motivo));
    if(e.decididoEm!=null)historico.add(new Evento(e.decididoEm,e.status,
        e.observacaoFinanceiro==null?"Devolução fictícia integral registrada pelo Financeiro.":e.observacaoFinanceiro));
    return new Detalhe(e.id,e.clienteId,usuario.getNome(),cliente.getCpf(),usuario.getEmail(),cliente.getTelefone(),
        Boolean.TRUE.equals(usuario.getAtivo()),e.contratacaoId,e.valor,e.solicitadoEm,e.motivo,
        c.getOrigemCidade()+" / "+c.getDestinoCidade(),e.status,historico);
  }

  public record ReembolsoCliente(Long id,Long contratacaoId,BigDecimal valor,String status,String motivo,LocalDateTime solicitadoEm,LocalDateTime decididoEm,String observacao,List<Evento> historico){}
  @Transactional(readOnly=true)
  public List<ReembolsoCliente> historicoCliente(String email){return repo.findByClienteIdOrderBySolicitadoEmDesc(clienteId(email)).stream().map(e->new ReembolsoCliente(e.id,e.contratacaoId,e.valor,e.status,e.motivo,e.solicitadoEm,e.decididoEm,e.observacaoFinanceiro,detalhe(e).historico())).toList();}

  public record AtendimentoReembolso(Long id,String assunto,String descricao,String status,
      LocalDateTime criadoEm,List<Evento> mensagens) {}
  @Transactional(readOnly=true)
  public List<AtendimentoReembolso> atendimentosCliente(String email) {
    var usuario=auth.buscarPorEmail(email).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND));
    clienteId(email);
    return atendimentos.findByUsuarioIdOrderByCriadoEmDesc(usuario.getId()).stream()
      .filter(a -> {
        String assunto=a.getAssunto().toLowerCase(Locale.ROOT);
        return assunto.contains("reembolso") || assunto.contains("estorno")
            || "REEMBOLSO".equalsIgnoreCase(a.getTipo()) || "ESTORNO".equalsIgnoreCase(a.getTipo());
      })
      .map(a -> new AtendimentoReembolso(a.getId(),a.getAssunto(),a.getDescricao(),a.getStatus(),a.getCriadoEm(),
        eventos.findByAtendimentoIdOrderByCriadoEmAscIdAsc(a.getId()).stream()
          .filter(e -> "RESPOSTA".equals(e.getAcao()))
          .map(e -> new Evento(e.getCriadoEm(),"RESPOSTA",e.getMensagem())).toList()))
      .toList();
  }
}
