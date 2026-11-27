package com.nexora.backend.notificacoes;
import java.time.LocalDateTime;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
@Service
public class NotificacoesService {
  private final JdbcTemplate db;
  private final boolean postgres;
  public NotificacoesService(JdbcTemplate db){this.db=db;this.postgres=Boolean.TRUE.equals(db.execute((ConnectionCallback<Boolean>)c->c.getMetaData().getDatabaseProductName().equals("PostgreSQL")));}
  public record Item(Long id,String titulo,String mensagem,String link,LocalDateTime criadoEm,LocalDateTime lidaEm){}
  public record Caixa(List<Item> itens,long naoLidas){}
  private Long usuario(String email){return db.query("SELECT id FROM nexora.nexo_usuarios_auth WHERE email=?",(r,n)->r.getLong(1),email).stream().findFirst().orElseThrow(()->new ResponseStatusException(HttpStatus.UNAUTHORIZED));}
  @Transactional
  public void enviar(Long usuario,String chave,String titulo,String mensagem,String link){
    if(usuario==null)return;
    if(!link.startsWith("/Perfil"))throw new IllegalArgumentException("Destino de notificação inválido.");
    String sql="INSERT INTO nexora.nexo_notificacoes(usuario_id,chave_evento,titulo,mensagem,link,criado_em) ";
    if(postgres)db.update(sql+"VALUES (?,?,?,?,?,CURRENT_TIMESTAMP) ON CONFLICT(usuario_id,chave_evento) DO NOTHING",usuario,chave,titulo,mensagem,link);
    else if(db.queryForObject("SELECT count(*) FROM nexora.nexo_notificacoes WHERE usuario_id=? AND chave_evento=?",Long.class,usuario,chave)==0)db.update(sql+"VALUES (?,?,?,?,?,CURRENT_TIMESTAMP)",usuario,chave,titulo,mensagem,link);
  }
  public void cliente(Long cliente,String chave,String titulo,String mensagem,String link){
    db.query("SELECT usuario_id FROM nexora.nexo_clientes WHERE id=?",(r,n)->r.getLong(1),cliente).forEach(u->enviar(u,chave,titulo,mensagem,link));
  }
  public void setor(String setor,String chave,String titulo,String mensagem,String link){
    List<Long> ids="ADMINISTRADOR".equals(setor)?db.query("SELECT id FROM nexora.nexo_usuarios_auth WHERE tipo_usuario='ADM' AND ativo=true AND bloqueado=false",(r,n)->r.getLong(1)):
      db.query("SELECT DISTINCT u.id FROM nexora.nexo_usuarios_auth u JOIN nexora.nexo_setores s ON s.usuario_id=u.id WHERE upper(trim(s.nome_setor))=? AND u.ativo=true AND u.bloqueado=false",(r,n)->r.getLong(1),setor);
    ids.forEach(u->enviar(u,chave,titulo,mensagem,link));
  }
  @Transactional(readOnly=true)
  public Caixa listar(String email){Long u=usuario(email);return new Caixa(db.query("SELECT id,titulo,mensagem,link,criado_em,lida_em FROM nexora.nexo_notificacoes WHERE usuario_id=? ORDER BY criado_em DESC,id DESC LIMIT 50",(r,n)->new Item(r.getLong("id"),r.getString("titulo"),r.getString("mensagem"),r.getString("link"),r.getTimestamp("criado_em").toLocalDateTime(),r.getTimestamp("lida_em")==null?null:r.getTimestamp("lida_em").toLocalDateTime()),u),db.queryForObject("SELECT count(*) FROM nexora.nexo_notificacoes WHERE usuario_id=? AND lida_em IS NULL",Long.class,u));}
  @Transactional
  public void ler(Long id,String email){Long u=usuario(email);if(db.update("UPDATE nexora.nexo_notificacoes SET lida_em=COALESCE(lida_em,CURRENT_TIMESTAMP) WHERE id=? AND usuario_id=?",id,u)==0)throw new ResponseStatusException(HttpStatus.NOT_FOUND,"Notificação não encontrada.");}
  @Transactional
  public void lerTodas(String email){db.update("UPDATE nexora.nexo_notificacoes SET lida_em=CURRENT_TIMESTAMP WHERE usuario_id=? AND lida_em IS NULL",usuario(email));}
}
