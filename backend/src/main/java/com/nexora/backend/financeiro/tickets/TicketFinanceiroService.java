package com.nexora.backend.financeiro.tickets;
import com.nexora.backend.financeiro.estornos.EstornoRepository;
import com.nexora.backend.cliente.cadastro.ClienteRepository;
import com.nexora.backend.contratacao.ContratacaoRepository;
import com.nexora.backend.autenticacao.model.UsuarioAuth;
import com.nexora.backend.autenticacao.repository.UsuarioAuthRepository;
import jakarta.validation.constraints.*;
import java.time.LocalDateTime;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class TicketFinanceiroService {
  private final TicketFinanceiroRepository tickets;
  private final MensagemTicketFinanceiroRepository mensagens;
  private final ClienteRepository clientes;
  private final UsuarioAuthRepository usuarios;
  private final ContratacaoRepository contratacoes;
  private final EstornoRepository estornos;
  private final com.nexora.backend.atendimento.AtendimentoRepository atendimentos;
  private final com.nexora.backend.compartilhado.atendimento.AtendimentoEventoRepository eventos;
  public TicketFinanceiroService(TicketFinanceiroRepository tickets,MensagemTicketFinanceiroRepository mensagens,
      ClienteRepository clientes,UsuarioAuthRepository usuarios,ContratacaoRepository contratacoes,EstornoRepository estornos,com.nexora.backend.atendimento.AtendimentoRepository atendimentos,com.nexora.backend.compartilhado.atendimento.AtendimentoEventoRepository eventos){
    this.tickets=tickets;this.mensagens=mensagens;this.clientes=clientes;this.usuarios=usuarios;this.contratacoes=contratacoes;this.estornos=estornos;this.atendimentos=atendimentos;this.eventos=eventos;
  }
  public record Novo(Long clienteId,Long contratacaoId,Long estornoId,
      @NotBlank @Pattern(regexp="SUPORTE|PEDIDO|ESTORNO") String tipo,
      @NotBlank @Size(min=3,max=150) String assunto,@NotBlank @Size(max=4000) String mensagem,@NotNull UUID chave){
    public Novo{if(assunto!=null)assunto=assunto.trim();if(mensagem!=null)mensagem=mensagem.trim();}
  }
  public record Enviar(@NotBlank @Size(max=4000) String mensagem,@NotNull UUID chave){public Enviar{if(mensagem!=null)mensagem=mensagem.trim();}}
  public record Status(@NotBlank @Pattern(regexp="EM_ANDAMENTO|CONCLUIDO") String status){}
  public record Resumo(Long id,Long clienteId,String clienteNome,Long contratacaoId,Long estornoId,String pedidoNumero,
      String assunto,String tipo,String status,String ultimaMensagem,LocalDateTime ultimaMensagemEm){}
  public record Mensagem(Long id,String remetente,String nomeRemetente,String mensagem,LocalDateTime enviadaEm){}
  public record Detalhe(Long id,Long clienteId,String clienteNome,Long contratacaoId,Long estornoId,String assunto,
      String tipo,String status,List<Mensagem> mensagens){}
  private UsuarioAuth usuario(String email){return usuarios.findByEmail(email).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Usuário não encontrado."));}
  private Long clienteId(String email){return clientes.findByUsuarioId(usuario(email).getId()).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Cliente não encontrado.")).getId();}
  private TicketFinanceiro acessar(Long id,String email,boolean financeiro,boolean bloquear){
    var t=(bloquear?tickets.bloquear(id):tickets.findById(id)).orElseThrow(()->naoEncontrado());
    if(!financeiro&&!Objects.equals(t.clienteId,clienteId(email)))throw naoEncontrado();return t;
  }
  private ResponseStatusException naoEncontrado(){return new ResponseStatusException(HttpStatus.NOT_FOUND,"Ticket não encontrado.");}
  private String nomeCliente(Long id){var c=clientes.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Cliente não encontrado."));
    return usuarios.findById(c.getUsuarioId()).orElseThrow().getNome();}
  private Resumo resumo(TicketFinanceiro t){var m=mensagens.findFirstByTicketIdOrderByEnviadaEmDescIdDesc(t.id);
    return new Resumo(t.id,t.clienteId,nomeCliente(t.clienteId),t.contratacaoId,t.estornoId,t.contratacaoId==null?null:String.valueOf(t.contratacaoId),
        t.assunto,t.tipo,t.status,m.map(v->v.mensagem).orElse(""),t.atualizadoEm);}
  private Detalhe detalhe(TicketFinanceiro t){return new Detalhe(t.id,t.clienteId,nomeCliente(t.clienteId),t.contratacaoId,t.estornoId,t.assunto,t.tipo,t.status,
      mensagens.findByTicketIdOrderByEnviadaEmAscIdAsc(t.id).stream().map(m->new Mensagem(m.id,m.remetente,m.nomeRemetente,m.mensagem,m.enviadaEm)).toList());}
  @Transactional(readOnly=true)
  public List<Resumo> listar(String email,boolean financeiro){return (financeiro?tickets.findAllByOrderByAtualizadoEmDescIdDesc():tickets.findByClienteIdOrderByAtualizadoEmDescIdDesc(clienteId(email)))
      .stream().map(this::resumo).toList();}
  @Transactional(readOnly=true)
  public Detalhe consultar(Long id,String email,boolean financeiro){return detalhe(acessar(id,email,financeiro,false));}
  @Transactional
  public Detalhe abrir(Novo r,String email,boolean financeiro){
    Long cliente=financeiro?r.clienteId():clienteId(email);
    if(cliente==null)throw new IllegalArgumentException("Selecione o Cliente.");
    if(!financeiro&&r.clienteId()!=null&&!Objects.equals(cliente,r.clienteId()))throw naoEncontrado();
    var cadastro=clientes.findById(cliente).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Cliente não encontrado."));
    var conta=usuarios.findById(cadastro.getUsuarioId()).orElseThrow();
    if(!"CLIENTE".equals(conta.getTipoUsuario()))throw new IllegalArgumentException("Cadastro não corresponde a um Cliente.");
    var repetido=tickets.findByChave(r.chave().toString());
    if(repetido.isPresent()){
      var t=acessar(repetido.get().id,email,financeiro,false);
      if(!Objects.equals(t.criadoPor,email)||!Objects.equals(t.clienteId,cliente)||!Objects.equals(t.assunto,r.assunto())
          ||!Objects.equals(t.tipo,r.tipo())||!Objects.equals(t.contratacaoId,r.contratacaoId())||!Objects.equals(t.estornoId,r.estornoId()))
        throw new IllegalStateException("Chave já utilizada em outro ticket.");
      var primeira=mensagens.findByTicketIdAndChave(t.id,r.chave().toString()).orElseThrow();
      if(!Objects.equals(primeira.mensagem,r.mensagem()))throw new IllegalStateException("Chave já utilizada com outra mensagem.");
      return detalhe(t);
    }
    if("PEDIDO".equals(r.tipo())&&r.contratacaoId()==null)throw new IllegalArgumentException("Informe a contratação.");
    if(r.contratacaoId()!=null)contratacoes.findById(r.contratacaoId()).filter(c->Objects.equals(c.getClienteId(),cliente))
        .orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Contratação não encontrada para este Cliente."));
    if("ESTORNO".equals(r.tipo())){
      if(r.estornoId()==null||r.contratacaoId()==null)throw new IllegalArgumentException("Informe o estorno e sua contratação.");
      estornos.findById(r.estornoId()).filter(e->Objects.equals(e.getClienteId(),cliente)&&Objects.equals(e.getContratacaoId(),r.contratacaoId()))
          .orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Estorno não encontrado para este Cliente."));
      if(tickets.findByEstornoId(r.estornoId()).isPresent())throw new IllegalStateException("Já existe um ticket para este estorno. Abra a conversa na lista.");
    }else if(r.estornoId()!=null)throw new IllegalArgumentException("Use o tipo ESTORNO para vincular um estorno.");
    var t=new TicketFinanceiro();t.clienteId=cliente;t.contratacaoId=r.contratacaoId();t.estornoId=r.estornoId();
    t.tipo=r.tipo();t.assunto=r.assunto();t.chave=r.chave().toString();t.criadoPor=email;t.criadoEm=LocalDateTime.now();t.atualizadoEm=t.criadoEm;
    t.status=financeiro?"AGUARDANDO_CLIENTE":"RESPONDIDO";tickets.save(t);
    gravar(t,r.mensagem(),r.chave(),email,financeiro);return detalhe(t);
  }
  private void gravar(TicketFinanceiro t,String texto,UUID chave,String email,boolean financeiro){
    var u=usuario(email);var m=new MensagemTicketFinanceiro();m.ticketId=t.id;m.chave=chave.toString();
    m.usuarioId=u.getId();m.nomeRemetente=u.getNome();m.remetente=financeiro?"FINANCEIRO":"CLIENTE";m.mensagem=texto;m.enviadaEm=LocalDateTime.now();
    mensagens.save(m);
    if(financeiro && t.atendimentoId!=null){
      var a=atendimentos.findById(t.atendimentoId).orElseThrow();
      eventos.save(new com.nexora.backend.compartilhado.atendimento.AtendimentoEvento(a.getId(),u.getId(),"RESPOSTA","Financeiro: "+texto));
      a.setStatus("RESPONDIDO");a.setAtualizadoEm(m.enviadaEm);atendimentos.save(a);
    }
    t.status=financeiro?"AGUARDANDO_CLIENTE":"RESPONDIDO";t.atualizadoEm=m.enviadaEm;tickets.save(t);
  }
  @Transactional
  public Detalhe enviar(Long id,Enviar r,String email,boolean financeiro){
    var t=acessar(id,email,financeiro,true);var repetida=mensagens.findByTicketIdAndChave(id,r.chave().toString());
    if(repetida.isPresent()){
      var m=repetida.get();if(!Objects.equals(m.usuarioId,usuario(email).getId())||!Objects.equals(m.mensagem,r.mensagem()))
        throw new IllegalStateException("Chave já utilizada com outra mensagem.");return detalhe(t);
    }
    if("CONCLUIDO".equals(t.status))throw new IllegalStateException("Ticket concluído. Aguarde a reabertura pelo Financeiro.");
    gravar(t,r.mensagem(),r.chave(),email,financeiro);return detalhe(t);
  }
  @Transactional
  public Detalhe status(Long id,Status r,String email){var t=acessar(id,email,true,true);t.status=r.status();t.atualizadoEm=LocalDateTime.now();tickets.save(t);return detalhe(t);}

  @Transactional(readOnly=true)
  public Long ticketDoAtendimento(Long atendimento){return tickets.findByAtendimentoId(atendimento).map(t->t.id).orElse(null);}
  @Transactional
  public Long encaminharAtendimento(Long id,String email){
    var a=atendimentos.buscarParaAtualizar(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Atendimento não encontrado."));
    var existente=tickets.findByAtendimentoId(id);if(existente.isPresent())return existente.get().id;
    if("FINALIZADO".equals(a.getStatus()))throw new ResponseStatusException(HttpStatus.CONFLICT,"Atendimento finalizado.");
    var cliente=clientes.findByUsuarioId(a.getUsuarioId()).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Atendimento não pertence a um Cliente."));
    var u=usuario(email);var agora=LocalDateTime.now();
    var t=new TicketFinanceiro();t.atendimentoId=id;t.clienteId=cliente.getId();t.tipo="SUPORTE";t.assunto=a.getAssunto();
    t.chave=UUID.nameUUIDFromBytes(("CENTRAL_ATENDIMENTO:"+id).getBytes(java.nio.charset.StandardCharsets.UTF_8)).toString();
    t.criadoPor=email;t.criadoEm=agora;t.atualizadoEm=agora;t.status="EM_ANDAMENTO";tickets.save(t);
    var m=new MensagemTicketFinanceiro();m.ticketId=t.id;m.chave=UUID.randomUUID().toString();m.usuarioId=u.getId();m.nomeRemetente=u.getNome();m.remetente="CENTRAL";
    m.mensagem=a.getDescricao();m.enviadaEm=agora;mensagens.save(m);
    eventos.save(new com.nexora.backend.compartilhado.atendimento.AtendimentoEvento(id,u.getId(),"ENCAMINHADO_FINANCEIRO","Atendimento encaminhado ao Financeiro. Ticket #"+t.id));
    a.setAtualizadoEm(agora);atendimentos.save(a);return t.id;
  }
}
