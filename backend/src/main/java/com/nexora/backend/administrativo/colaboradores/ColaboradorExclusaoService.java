package com.nexora.backend.administrativo.colaboradores;

import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

/** Removes only records owned by a sector account. Corporate payments and the audit trail survive. */
@Service
public class ColaboradorExclusaoService {
  private final JdbcTemplate jdbc;
  private final AdminColaboradoresService colaboradores;
  public ColaboradorExclusaoService(JdbcTemplate jdbc,AdminColaboradoresService colaboradores){this.jdbc=jdbc;this.colaboradores=colaboradores;}
  @Transactional public void excluir(Long id,String autor){
    var c=colaboradores.buscar(id);
    var contas=jdbc.queryForList("SELECT id,tipo_usuario,email FROM nexora.nexo_usuarios_auth WHERE id=? FOR UPDATE",c.usuarioId());
    if(contas.size()!=1)throw new ResponseStatusException(HttpStatus.NOT_FOUND,"Colaborador não encontrado.");
    var conta=contas.getFirst();
    if(!"SETOR".equals(conta.get("tipo_usuario"))||autor.equalsIgnoreCase(c.email()))
      throw new ResponseStatusException(HttpStatus.CONFLICT,"Não é permitido excluir esta conta por Colaboradores.");
    // A shared login cannot be removed through a single sector record.
    if(jdbc.queryForObject("SELECT COUNT(*) FROM nexora.nexo_setores WHERE usuario_id=?",Long.class,c.usuarioId())!=1)
      throw new ResponseStatusException(HttpStatus.CONFLICT,"A conta possui mais de um vínculo de setor.");
    for(String table:List.of("nexo_clientes","nexo_motoristas","nexo_administradores"))
      if(existe(table)&&jdbc.queryForObject("SELECT COUNT(*) FROM nexora."+table+" WHERE usuario_id=?",Long.class,c.usuarioId())>0)
        throw new ResponseStatusException(HttpStatus.CONFLICT,"A conta possui outro perfil vinculado e não pode ser excluída aqui.");
    jdbc.update("UPDATE nexora.nexo_logs_auditoria SET usuario_nome=COALESCE(usuario_nome,?),setor=COALESCE(setor,?) WHERE usuario_id=?",c.nome(),c.nomeSetor(),c.usuarioId());
    jdbc.update("DELETE FROM nexora.nexo_atendimento_eventos WHERE autor_usuario_id=? OR atendimento_id IN (SELECT id FROM nexora.nexo_atendimentos WHERE usuario_id=?)",c.usuarioId(),c.usuarioId());
    jdbc.update("DELETE FROM nexora.nexo_atendimentos WHERE usuario_id=?",c.usuarioId());
    jdbc.update("DELETE FROM nexora.nexo_ticket_mensagens WHERE usuario_id=?",c.usuarioId());
    jdbc.update("DELETE FROM nexora.nexo_oficios WHERE remetente_usuario_id=?",c.usuarioId());
    jdbc.update("DELETE FROM nexora.nexo_comunicacoes_setores WHERE remetente_usuario_id=?",c.usuarioId());
    for(String table:List.of("nexo_chaves_seguranca","nexo_pins_seguranca","nexo_codigos_verificacao","nexo_tentativas_verificacao"))
      if(existe(table))jdbc.update("DELETE FROM nexora."+table+" WHERE usuario_id=?",c.usuarioId());
    if(existe("nexo_notificacoes"))jdbc.update("DELETE FROM nexora.nexo_notificacoes WHERE usuario_id=?",c.usuarioId());
    jdbc.update("DELETE FROM nexora.nexo_setores WHERE id=?",id);
    jdbc.update("DELETE FROM nexora.nexo_usuarios_auth WHERE id=?",c.usuarioId());
  }
  private boolean existe(String table){return Boolean.TRUE.equals(jdbc.queryForObject("SELECT COUNT(*)>0 FROM information_schema.tables WHERE lower(table_schema)='nexora' AND lower(table_name)=?",Boolean.class,table));}
}
