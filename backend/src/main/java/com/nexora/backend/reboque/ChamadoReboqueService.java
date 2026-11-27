package com.nexora.backend.reboque;
import com.nexora.backend.atendimento.*;
import com.nexora.backend.compartilhado.atendimento.*;
import com.nexora.backend.motorista.cadastro.*;
import com.nexora.backend.motorista.servicos.ServicosRepository;
import com.nexora.backend.autenticacao.repository.UsuarioAuthRepository;
import com.nexora.backend.operacional.service.OperacionalOcorrenciasService;
import com.nexora.backend.notificacoes.NotificacoesService;
import java.time.LocalDateTime;
import java.util.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
@Service @Transactional(readOnly=true)
public class ChamadoReboqueService {
 private static final List<String> ATIVOS=List.of("ACEITO","EM_ATENDIMENTO");
 private final com.nexora.backend.rastreamento.RotasPlanejadasService rotas;
 private final com.nexora.backend.rastreamento.RastreamentoRepository posicoes;
 private final ChamadoReboqueRepository repo;private final AtendimentoRepository atendimentos;
 private final AtendimentoEventoRepository eventos;private final CadastroMotoristaRepository motoristas;
 private final UsuarioAuthRepository usuarios;private final ServicosRepository servicos;
 private final OperacionalOcorrenciasService operacional;private final NotificacoesService avisos;
 public ChamadoReboqueService(ChamadoReboqueRepository repo,AtendimentoRepository atendimentos,AtendimentoEventoRepository eventos,CadastroMotoristaRepository motoristas,UsuarioAuthRepository usuarios,ServicosRepository servicos,OperacionalOcorrenciasService operacional,NotificacoesService avisos,com.nexora.backend.rastreamento.RotasPlanejadasService rotas,com.nexora.backend.rastreamento.RastreamentoRepository posicoes){this.posicoes=posicoes;this.rotas=rotas;this.repo=repo;this.atendimentos=atendimentos;this.eventos=eventos;this.motoristas=motoristas;this.usuarios=usuarios;this.servicos=servicos;this.operacional=operacional;this.avisos=avisos;}
 public record Detalhe(Long id,String tipoServico,Long ocorrenciaId,Long origemAtendimentoId,String solicitanteNome,String descricao,String localizacao,String status,Long motoristaId,String motoristaNome,LocalDateTime criadoEm,LocalDateTime aceitoEm,LocalDateTime iniciadoEm,LocalDateTime concluidoEm,com.nexora.backend.rastreamento.RotasPlanejadasService.Ponto destinoPonto){}
 public record Estado(Detalhe chamado){}
 public record Caixa(boolean habilitado,String impedimento,List<Detalhe> disponiveis,List<Detalhe> meus){}
 private ResponseStatusException falta(){return new ResponseStatusException(HttpStatus.NOT_FOUND,"Chamado não encontrado.");}
 private ResponseStatusException conflito(String m){return new ResponseStatusException(HttpStatus.CONFLICT,m);}
 private Long usuario(String email){return usuarios.findByEmail(email).orElseThrow(this::falta).getId();}
 private Motorista motorista(String email){return motoristas.findByUsuarioId(usuario(email)).orElseThrow(this::falta);}
 private boolean resolvido(String status){return Set.of("RESOLVIDO","RESOLVIDA","FINALIZADO").contains(status);}
 private boolean aberto(ChamadoReboque c){return atendimentos.findById(c.ocorrenciaId).map(a->!resolvido(a.getStatus())).orElse(false);}
 private String impedimento(Motorista m){
  if(!Boolean.TRUE.equals(m.getHabilitadoReboque()))return "O Operacional precisa habilitar seu cadastro para serviços de reboque.";
  if(servicos.findFirstByMotoristaIdAndStatusInOrderByAtualizadoEmDesc(m.getId(),List.of("ACEITO","EM_VIAGEM")).isPresent())return "Conclua a viagem de carga atual antes de aceitar um reboque.";
  if(repo.existsByMotoristaIdAndStatusIn(m.getId(),ATIVOS))return "Você já possui um serviço de reboque em andamento.";
  return null;
 }
 private com.nexora.backend.rastreamento.RotasPlanejadasService.Ponto destinoSocorro(ChamadoReboque c){
  if(c.motoristaId==null)return null;
  var solicitante=motoristas.findByUsuarioId(c.solicitanteUsuarioId).orElse(null);if(solicitante==null)return null;
  return servicos.findFirstByMotoristaIdAndStatusInOrderByAtualizadoEmDesc(solicitante.getId(),List.of("ACEITO","EM_VIAGEM"))
    .flatMap(s->posicoes.findByContratacaoId(s.getContratacaoId()))
    .filter(p->Objects.equals(p.getMotoristaId(),solicitante.getId()))
    .map(p->new com.nexora.backend.rastreamento.RotasPlanejadasService.Ponto(p.getLatitude(),p.getLongitude())).orElse(null);
 }
 private Detalhe detalhe(ChamadoReboque c){
  String solicitante=usuarios.findById(c.solicitanteUsuarioId).orElseThrow(this::falta).getNome();
  String nome=c.motoristaId==null?null:motoristas.findById(c.motoristaId).flatMap(m->usuarios.findById(m.getUsuarioId())).map(u->u.getNome()).orElse("Motorista responsável");
  return new Detalhe(c.id,"REBOQUE",c.ocorrenciaId,c.origemAtendimentoId,solicitante,c.descricao,c.localizacao,c.status,c.motoristaId,nome,c.criadoEm,c.aceitoEm,c.iniciadoEm,c.concluidoEm,destinoSocorro(c));
 }
 public Caixa caixa(String email){var m=motorista(email);String motivo=impedimento(m);
  var livres=motivo==null?repo.findByStatusOrderByCriadoEmDesc("DISPONIVEL").stream().filter(this::aberto).filter(c->!Objects.equals(c.solicitanteUsuarioId,m.getUsuarioId())).map(this::detalhe).toList():List.<Detalhe>of();
  return new Caixa(Boolean.TRUE.equals(m.getHabilitadoReboque()),motivo,livres,repo.findByMotoristaIdOrderByCriadoEmDesc(m.getId()).stream().map(this::detalhe).toList());
 }
 public Estado consultarOperacional(Long id){operacional.buscarPorId(id);return new Estado(repo.findByOcorrenciaId(id).map(this::detalhe).orElse(null));}
 public Estado consultarCentral(Long id){var a=atendimentos.findById(id).orElseThrow(this::falta);if(!"MOTORISTA".equals(usuarios.findById(a.getUsuarioId()).orElseThrow(this::falta).getTipoUsuario()))throw falta();return new Estado(repo.findByOrigemAtendimentoId(id).map(this::detalhe).orElse(null));}
 public Estado consultarSolicitante(Long id,String email){var a=atendimentos.findByIdAndUsuarioId(id,usuario(email)).orElseThrow(this::falta);return new Estado(repo.findByOrigemAtendimentoId(a.getId()).map(this::detalhe).orElse(null));}
 @Transactional public Map<String,Object> habilitar(Long id,boolean habilitado){var m=motoristas.bloquear(id).orElseThrow(this::falta);
  if(!"MOTORISTA".equals(usuarios.findById(m.getUsuarioId()).orElseThrow(this::falta).getTipoUsuario()))throw falta();
  m.setHabilitadoReboque(habilitado);motoristas.save(m);
  if(habilitado)for(var c:repo.findByStatusOrderByCriadoEmDesc("DISPONIVEL"))if(aberto(c)&&!Objects.equals(c.solicitanteUsuarioId,m.getUsuarioId()))avisos.enviar(m.getUsuarioId(),"REBOQUE_DISPONIVEL:"+c.id,"Novo serviço de reboque","Há um chamado aguardando aceite.","/PerfilMotorista/servicos");
  return Map.of("id",id,"habilitadoReboque",habilitado);
 }
 @Transactional public Detalhe publicar(Long id,String email){
  var op=atendimentos.buscarParaAtualizar(id).filter(a->"OCORRENCIA_OPERACIONAL".equals(a.getTipo())).orElseThrow(this::falta);
  var dto=operacional.buscarPorId(id);var origem=eventos.findFirstByAtendimentoIdAndAcaoOrderByCriadoEmDescIdDesc(id,"ORIGEM_CENTRAL").orElseThrow(()->conflito("O chamado deve ser encaminhado pela Central."));
  var fonte=atendimentos.findById(Long.valueOf(origem.getMensagem())).orElseThrow(this::falta);
  var existente=repo.findByOcorrenciaId(id);if(existente.isPresent())return detalhe(existente.get());
  if(!"REBOQUE".equals(fonte.getTipo())||resolvido(op.getStatus()))throw conflito("Não há solicitação de reboque aberta nesta ocorrência.");
  var c=new ChamadoReboque();c.ocorrenciaId=id;c.origemAtendimentoId=fonte.getId();c.solicitanteUsuarioId=fonte.getUsuarioId();c.status="DISPONIVEL";c.descricao=fonte.getDescricao();c.localizacao=dto.localizacao();c.criadoEm=LocalDateTime.now();repo.saveAndFlush(c);
  registrar(c,"REBOQUE_DISPONIVEL","Serviço de reboque disponibilizado aos motoristas habilitados",email);
  for(var m:motoristas.findAll())if(Boolean.TRUE.equals(m.getHabilitadoReboque())&&!Objects.equals(m.getUsuarioId(),c.solicitanteUsuarioId))usuarios.findById(m.getUsuarioId()).filter(u->Boolean.TRUE.equals(u.getAtivo())&&!Boolean.TRUE.equals(u.getBloqueado())&&"MOTORISTA".equals(u.getTipoUsuario())).ifPresent(u->avisos.enviar(u.getId(),"REBOQUE_DISPONIVEL:"+c.id,"Novo serviço de reboque","Há um chamado aguardando aceite. O primeiro motorista que aceitar será responsável.","/PerfilMotorista/servicos"));
  notificar(c,"DISPONIVEL","Reboque aguardando aceite");return detalhe(c);
 }
 @Transactional public Detalhe aceitar(Long id,String email){
  var cadastro=motorista(email);var m=motoristas.bloquear(cadastro.getId()).orElseThrow(this::falta);var c=repo.bloquear(id).orElseThrow(this::falta);
  if(Objects.equals(c.motoristaId,m.getId()))return detalhe(c);
  if(!"DISPONIVEL".equals(c.status))throw conflito("Outro motorista já aceitou este serviço de reboque.");
  if(Objects.equals(c.solicitanteUsuarioId,m.getUsuarioId()))throw conflito("Você não pode aceitar seu próprio pedido de socorro.");
  String motivo=impedimento(m);if(motivo!=null)throw conflito(motivo);
  if(!aberto(c))throw conflito("Esta ocorrência já foi encerrada.");
  c.motoristaId=m.getId();c.status="ACEITO";c.aceitoEm=LocalDateTime.now();repo.save(c);
  operacional.atualizarStatus(c.ocorrenciaId,"EM_ANDAMENTO",email);
  registrar(c,"REBOQUE_ACEITO","Reboque aceito por "+usuarios.findById(m.getUsuarioId()).orElseThrow().getNome(),email);
  notificar(c,"ACEITO","Motorista aceitou o reboque");return detalhe(c);
 }
 @Transactional public Detalhe andamento(Long id,String email,boolean concluir){
  var m=motorista(email);var c=repo.bloquear(id).orElseThrow(this::falta);if(!Objects.equals(c.motoristaId,m.getId()))throw falta();
  String destino=concluir?"CONCLUIDO":"EM_ATENDIMENTO";if(destino.equals(c.status))return detalhe(c);
  if(concluir?!"EM_ATENDIMENTO".equals(c.status):!"ACEITO".equals(c.status))throw conflito("Inicie o atendimento antes de concluí-lo.");
  c.status=destino;if(concluir)c.concluidoEm=LocalDateTime.now();else c.iniciadoEm=LocalDateTime.now();repo.save(c);
  if(concluir)operacional.atualizarStatus(c.ocorrenciaId,"RESOLVIDO",email);
  registrar(c,"REBOQUE_"+destino,concluir?"Serviço de reboque concluído pelo responsável":"Atendimento do reboque iniciado pelo responsável",email);
  notificar(c,destino,concluir?"Serviço de reboque concluído":"Atendimento do reboque iniciado");return detalhe(c);
 }
 public record ResumoOperacional(Long id,Long ocorrenciaId,String status,String localizacao,String motoristaNome,String solicitanteNome){}
 public List<ResumoOperacional> solicitacoesOperacional(){
  return operacional.listarTodas().stream().filter(o->"REBOQUE".equals(o.tipo())).map(o->{
    var chamado=repo.findByOcorrenciaId(o.id());
    if(chamado.isPresent()){var c=detalhe(chamado.get());return new ResumoOperacional(c.id(),o.id(),c.status(),o.localizacao(),c.motoristaNome(),c.solicitanteNome());}
    return resolvido(o.status())?null:new ResumoOperacional(null,o.id(),"AGUARDANDO_DISPONIBILIZACAO",o.localizacao(),null,o.motoristaNome());
  }).filter(Objects::nonNull).toList();
 }
 public List<Detalhe> listarOperacional(){return repo.findAll(org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC,"criadoEm")).stream().map(this::detalhe).toList();}
 public record Monitoramento(Long id,Long ocorrenciaId,String motoristaNome,String statusServico,Double latitude,Double longitude,Double velocidade,LocalDateTime localizacaoAtualizadaEm,boolean localizacaoRecente,boolean localizacaoDisponivel,com.nexora.backend.rastreamento.RotasPlanejadasService.Estado rota){}
 public List<Monitoramento> monitoramento(){return repo.findAll().stream().filter(c->ATIVOS.contains(c.status)).map(c->{var r=rotas.consultarInterno("REBOQUE",c.id);boolean recente=r.atualizadoEm()!=null&&!r.atualizadoEm().isBefore(LocalDateTime.now().minusMinutes(2));return new Monitoramento(c.id,c.ocorrenciaId,detalhe(c).motoristaNome(),c.status,r.latitude(),r.longitude(),r.velocidade(),r.atualizadoEm(),recente,r.latitude()!=null,r);}).toList();}
 private void registrar(ChamadoReboque c,String acao,String mensagem,String email){Long autor=usuario(email);eventos.save(new AtendimentoEvento(c.ocorrenciaId,autor,acao,mensagem));eventos.save(new AtendimentoEvento(c.origemAtendimentoId,autor,acao,mensagem));}
 private void notificar(ChamadoReboque c,String versao,String titulo){String chave="CHAMADO_REBOQUE:"+c.id+":"+versao;
  avisos.enviar(c.solicitanteUsuarioId,chave,titulo,"Acompanhe as atualizações do seu pedido de socorro.","/PerfilMotorista/central");
  avisos.setor("CENTRAL",chave,titulo,"Confira o responsável e o andamento do serviço de reboque.","/PerfilSetorCen/CentralReboque");
  avisos.setor("OPERACIONAL",chave,titulo,"Confira o responsável e o andamento do serviço de reboque.","/PerfilSetorOper/ocorrencia");
 }
}
