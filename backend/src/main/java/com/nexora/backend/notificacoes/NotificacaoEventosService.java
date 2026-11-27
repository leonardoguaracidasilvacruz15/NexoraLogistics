package com.nexora.backend.notificacoes;
import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.ObjectMapper;

/** Turns confirmed domain events into user-owned, deduplicated notifications. */
@Service
public class NotificacaoEventosService {
  private final NotificacoesService caixa;private final JdbcTemplate db;private final ObjectMapper json;
  public NotificacaoEventosService(NotificacoesService caixa,JdbcTemplate db,ObjectMapper json){this.caixa=caixa;this.db=db;this.json=json;}
  private Long id(Map<?,?> body){Object id=body.get("id");return id instanceof Number n?n.longValue():null;}
  private Long original(Long id){var origem=db.query("SELECT mensagem FROM nexora.nexo_atendimento_eventos WHERE atendimento_id=? AND acao='ORIGEM_CENTRAL' ORDER BY id DESC LIMIT 1",(r,n)->r.getString(1),id);return origem.isEmpty()?id:Long.valueOf(origem.getFirst());}
  private void donoAtendimento(Long id,String chave,String titulo,String mensagem){
    Long fonte=original(id);
    db.query("SELECT u.id,u.tipo_usuario FROM nexora.nexo_atendimentos a JOIN nexora.nexo_usuarios_auth u ON u.id=a.usuario_id WHERE a.id=?",r->{String perfil=r.getString("tipo_usuario");caixa.enviar(r.getLong("id"),chave,titulo,mensagem,"MOTORISTA".equals(perfil)?"/PerfilMotorista/central":"/PerfilCliente/Central");},fonte);
  }
  private String versaoAtendimento(Long id){return db.queryForObject("SELECT CAST(MAX(id) AS VARCHAR) FROM nexora.nexo_atendimento_eventos WHERE atendimento_id=?",String.class,id);}
  @Transactional
  public void registrar(String path,Object resposta){
    if(resposta==null)return;
    Object convertido=json.convertValue(resposta,Object.class);if(!(convertido instanceof Map<?,?> dados))return;
    Long id=id(dados);if(id==null)return;
    if(path.equals("/api/trabalhe-conosco/candidaturas")){
      caixa.setor("ADMINISTRADOR","CANDIDATURA:"+id,"Nova candidatura","Um novo currículo está disponível para análise.","/PerfilSetorAdmin/CandidatosAdmin");return;
    }
    if(path.equals("/api/cliente/contratacoes")){
      caixa.setor("FINANCEIRO","NOVA_CONTRATACAO:"+id,"Pedido aguardando aprovação","O pedido #"+id+" aguarda análise e definição do valor.","/PerfilSetorFin/LiberaServicos?contratacao="+id);return;
    }
    if(path.equals("/api/cliente/atendimentos")||path.equals("/api/motorista/atendimentos")){
      caixa.setor("CENTRAL","ATENDIMENTO:"+id,"Nova mensagem de "+(path.contains("/motorista/")?"motorista":"cliente"),"Há uma solicitação aguardando atendimento na Central.",path.contains("/motorista/")?"/PerfilSetorCen/CentralMotorista":"/PerfilSetorCen/CentralCliente");return;
    }
    if(path.matches("/api/central/(clientes|motoristas)/atendimentos/[0-9]+/respostas")||path.matches("/api/(central|operacional)/ocorrencias/[0-9]+/responder")){
      donoAtendimento(id,"RESPOSTA_ATENDIMENTO:"+id+":"+versaoAtendimento(id),"Nova resposta no atendimento","Sua solicitação recebeu uma resposta. Abra o atendimento para consultar.");
      if(path.startsWith("/api/operacional/"))caixa.setor("CENTRAL","RESPOSTA_OPERACIONAL:"+id+":"+versaoAtendimento(id),"Resposta do Operacional","A equipe respondeu ao motorista. Consulte a ocorrência.","/PerfilSetorCen/CentralOcorrencia");return;
    }
    if(path.matches("/api/operacional/ocorrencias/[0-9]+/status")){
      String versao=db.queryForObject("SELECT CAST(MAX(id) AS VARCHAR) FROM nexora.nexo_atendimento_eventos WHERE atendimento_id=? AND acao='STATUS'",String.class,id);
      if(versao!=null){
        donoAtendimento(id,"STATUS_OPERACIONAL:"+id+":"+versao,"Andamento da ocorrência atualizado","O Operacional atualizou a situação do seu atendimento.");
        caixa.setor("CENTRAL","STATUS_OPERACIONAL:"+id+":"+versao,"Andamento do reboque/ocorrência","Confira a situação atualizada pelo Operacional.","/PerfilSetorCen/CentralReboque");
      }return;
    }
    if(path.matches("/api/central/ocorrencias/[0-9]+/encaminhar-(reboque|operacional)")){
      caixa.setor("OPERACIONAL","OCORRENCIA_ENCAMINHADA:"+id,"Ocorrência encaminhada pela Central","Confira a solicitação e organize o atendimento.","/PerfilSetorOper/ocorrencia");return;
    }
    if(path.matches("/api/(central|operacional|financeiro|adm)/oficios")){
      String destino=String.valueOf(dados.get("destinatario"));
      String link=switch(destino){case "CENTRAL"->"/PerfilSetorCen/CentralSetores";case "FINANCEIRO"->"/PerfilSetorFin/Setores";case "OPERACIONAL"->"/PerfilSetorOper/setores";default->"/PerfilSetorAdmin/SetorAdmin";};
      caixa.setor(destino,"OFICIO:"+id,"Nova mensagem entre setores","Um setor enviou um ofício. Abra para consultar o conteúdo e os anexos.",link);return;
    }
    if(path.matches("/api/financeiro/tickets/[0-9]+/mensagens")){
      var fontes=db.query("SELECT atendimento_id FROM nexora.nexo_tickets_financeiros WHERE id=? AND atendimento_id IS NOT NULL",(r,n)->r.getLong(1),id);
      Long mensagem=db.queryForObject("SELECT MAX(id) FROM nexora.nexo_ticket_mensagens WHERE ticket_id=?",Long.class,id);
      if(!fontes.isEmpty())donoAtendimento(fontes.getFirst(),"MENSAGEM_FINANCEIRO:"+mensagem,"Resposta do Financeiro","O Financeiro respondeu à solicitação encaminhada pela Central.");return;
    }
    if(path.matches("/api/cliente/contratacoes/[0-9]+/estorno")){
      caixa.setor("FINANCEIRO","REEMBOLSO_SOLICITADO:"+id,"Reembolso solicitado","O Cliente solicitou análise de um reembolso simulado.","/PerfilSetorFin/Estornos");
      Object cliente=dados.get("clienteId");if(cliente instanceof Number n)caixa.cliente(n.longValue(),"REEMBOLSO_SOLICITADO:"+id,"Solicitação de reembolso recebida","Acompanhe a análise pelo seu histórico de reembolsos.","/PerfilCliente/Reembolsos");return;
    }
    if(path.startsWith("/api/financeiro/estornos/")){
      Object cliente=dados.get("clienteId");String status=String.valueOf(dados.get("status"));
      if(cliente instanceof Number n)caixa.cliente(n.longValue(),"REEMBOLSO_DECISAO:"+id+":"+status,"Atualização do reembolso","ESTORNO_CONFIRMADO".equals(status)?"O Financeiro confirmou seu reembolso simulado. Confira o registro e a data.":"O Financeiro analisou sua solicitação. Consulte a decisão e a observação.","/PerfilCliente/Reembolsos");
    }
  }
}
