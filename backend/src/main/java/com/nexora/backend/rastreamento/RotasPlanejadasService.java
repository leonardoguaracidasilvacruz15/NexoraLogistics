package com.nexora.backend.rastreamento;
import com.nexora.backend.motorista.servicos.*;
import com.nexora.backend.motorista.cadastro.*;
import com.nexora.backend.autenticacao.repository.UsuarioAuthRepository;
import com.nexora.backend.reboque.*;
import com.nexora.backend.notificacoes.NotificacoesService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.*;
import java.util.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import tools.jackson.databind.ObjectMapper;
@Service @Transactional(readOnly=true)
public class RotasPlanejadasService {
 private final RotaMonitoradaRepository repo;private final ServicosRepository servicos;
 private final ChamadoReboqueRepository chamados;private final CadastroMotoristaRepository motoristas;
 private final UsuarioAuthRepository usuarios;private final ViagemRegistroRepository registros;
 private final NotificacoesService avisos;private final ObjectMapper json;
 public RotasPlanejadasService(RotaMonitoradaRepository repo,ServicosRepository servicos,ChamadoReboqueRepository chamados,CadastroMotoristaRepository motoristas,UsuarioAuthRepository usuarios,ViagemRegistroRepository registros,NotificacoesService avisos,ObjectMapper json){this.repo=repo;this.servicos=servicos;this.chamados=chamados;this.motoristas=motoristas;this.usuarios=usuarios;this.registros=registros;this.avisos=avisos;this.json=json;}
 public record Ponto(@NotNull @DecimalMin("-90") @DecimalMax("90") Double latitude,@NotNull @DecimalMin("-180") @DecimalMax("180") Double longitude){}
 public record Trajeto(@NotNull @Size(min=2,max=5000) List<@Valid Ponto> pontos){}
 public record Gps(@NotNull @DecimalMin("-90") @DecimalMax("90") Double latitude,@NotNull @DecimalMin("-180") @DecimalMax("180") Double longitude,@DecimalMin("0") Double velocidade,@NotNull @DecimalMin("0") Double precisaoMetros){}
 public record Estado(List<Ponto> pontos,Double latitude,Double longitude,Double velocidade,Double precisaoMetros,LocalDateTime atualizadoEm,boolean foraRota,Double distanciaRotaMetros,boolean gpsConfiavel,int toleranciaMetros){}
 private ResponseStatusException falta(){return new ResponseStatusException(HttpStatus.NOT_FOUND,"Serviço não encontrado para este motorista.");}
 private String chave(String tipo,Long id){if(!Set.of("CARGA","REBOQUE").contains(tipo))throw falta();return tipo+":"+id;}
 private Long usuario(String email){return usuarios.findByEmail(email).orElseThrow(this::falta).getId();}
 private Long dono(String tipo,Long id,boolean lock){
  Long motorista;
  if("CARGA".equals(tipo)){var s=(lock?servicos.bloquearPorId(id):servicos.findById(id)).orElseThrow(this::falta);motorista=s.getMotoristaId();}
  else if("REBOQUE".equals(tipo)){var c=(lock?chamados.bloquear(id):chamados.findById(id)).orElseThrow(this::falta);motorista=c.getMotoristaId();}
  else throw falta();
  if(motorista==null)throw falta();return motoristas.findById(motorista).orElseThrow(this::falta).getUsuarioId();
 }
 private void proprio(String tipo,Long id,String email,boolean lock){if(!Objects.equals(dono(tipo,id,lock),usuario(email)))throw falta();}
 private boolean ativo(String tipo,Long id){return "CARGA".equals(tipo)?servicos.findById(id).map(s->Set.of("ACEITO","EM_VIAGEM").contains(s.getStatus())).orElse(false):chamados.findById(id).map(c->Set.of("ACEITO","EM_ATENDIMENTO").contains(c.getStatus())).orElse(false);}
 private boolean monitorar(String tipo,Long id){return "CARGA".equals(tipo)?registros.findById(id).map(r->r.saidaOrigem!=null&&r.chegadaDestino==null).orElse(false):chamados.findById(id).map(c->"EM_ATENDIMENTO".equals(c.getStatus())).orElse(false);}
 private List<Ponto> pontos(RotaMonitorada r){return r.pontosJson==null?List.of():List.of(json.readValue(r.pontosJson,Ponto[].class));}
 private Estado estado(RotaMonitorada r){return new Estado(pontos(r),r.latitude,r.longitude,r.velocidade,r.precisaoMetros,r.atualizadoEm,r.foraRota,r.distanciaRotaMetros,r.precisaoMetros!=null&&r.precisaoMetros<=100,300);}
 public Estado consultarInterno(String tipo,Long id){return estado(repo.findById(chave(tipo,id)).orElseGet(RotaMonitorada::new));}
 public Estado consultar(String tipo,Long id,String email){proprio(tipo,id,email,false);return consultarInterno(tipo,id);}
 @Transactional public Estado salvar(String tipo,Long id,String email,Trajeto request){
  proprio(tipo,id,email,true);if(!ativo(tipo,id))throw new ResponseStatusException(HttpStatus.CONFLICT,"O serviço não está ativo.");
  if(monitorar(tipo,id)&&repo.findById(chave(tipo,id)).map(r->!pontos(r).isEmpty()).orElse(false))throw new ResponseStatusException(HttpStatus.CONFLICT,"Defina o trajeto antes da saída da coleta ou do início do reboque.");
  if(request.pontos()==null||request.pontos().size()<2||request.pontos().size()>5000)throw new IllegalArgumentException("Marque de 2 a 5000 pontos do trajeto.");
  for(var p:request.pontos())if(p==null||p.latitude()==null||p.longitude()==null||!Double.isFinite(p.latitude())||!Double.isFinite(p.longitude())||Math.abs(p.latitude())>90||Math.abs(p.longitude())>180)throw new IllegalArgumentException("Ponto inválido.");
  if(request.pontos().stream().distinct().count()<2)throw new IllegalArgumentException("Marque pontos diferentes no trajeto.");
  var r=repo.findById(chave(tipo,id)).orElseGet(RotaMonitorada::new);r.id=chave(tipo,id);r.pontosJson=json.writeValueAsString(request.pontos());r.foraRota=false;r.leiturasFora=0;r.distanciaRotaMetros=null;r.avaliadoEm=null;repo.save(r);return estado(r);
 }
 @Transactional public Estado atualizarGpsReboque(Long id,String email,Gps gps){proprio("REBOQUE",id,email,true);if(!ativo("REBOQUE",id))throw new ResponseStatusException(HttpStatus.CONFLICT,"O serviço de reboque foi concluído.");return avaliar("REBOQUE",id,gps);}
 @Transactional public Estado avaliar(String tipo,Long id,Gps gps){
  if(gps==null||gps.latitude()==null||gps.longitude()==null||gps.precisaoMetros()==null)throw new IllegalArgumentException("GPS inválido.");
  for(Double v:List.of(gps.latitude(),gps.longitude(),gps.precisaoMetros()))if(!Double.isFinite(v))throw new IllegalArgumentException("GPS inválido.");
  if(Math.abs(gps.latitude())>90||Math.abs(gps.longitude())>180||gps.precisaoMetros()<0)throw new IllegalArgumentException("GPS inválido.");
  if(gps.velocidade()!=null&&(!Double.isFinite(gps.velocidade())||gps.velocidade()<0))throw new IllegalArgumentException("Velocidade inválida.");
  var r=repo.findById(chave(tipo,id)).orElseGet(RotaMonitorada::new);r.id=chave(tipo,id);r.latitude=gps.latitude();r.longitude=gps.longitude();r.velocidade=gps.velocidade();r.precisaoMetros=gps.precisaoMetros();r.atualizadoEm=LocalDateTime.now();
  var trajeto=pontos(r);
  if(trajeto.size()<2||!monitorar(tipo,id)){r.foraRota=false;r.leiturasFora=0;r.distanciaRotaMetros=null;}
  else if(gps.precisaoMetros()>100){r.leiturasFora=0;}
  else if(r.avaliadoEm==null||!r.avaliadoEm.isAfter(r.atualizadoEm.minusSeconds(5))){
   r.avaliadoEm=r.atualizadoEm;double distancia=distanciaMetros(trajeto,new Ponto(gps.latitude(),gps.longitude()));r.distanciaRotaMetros=distancia;
   if(distancia>300){r.leiturasFora++;if(r.leiturasFora>=2&&!r.foraRota){r.foraRota=true;r.episodio++;Long u=dono(tipo,id,false);String chave="DESVIO_ROTA:"+r.id+":"+r.episodio;
    avisos.enviar(u,chave,"Atenção: desvio da rota planejada","Você se afastou do trajeto marcado. Pare em local seguro e confira a rota.","/PerfilMotorista/rotas");
    avisos.setor("OPERACIONAL",chave,"Motorista fora da rota planejada","Confira o GPS e o trajeto do motorista no monitoramento.","/PerfilSetorOper/monitoramento");}}
   else{r.leiturasFora=0;if(distancia<200)r.foraRota=false;}
  }
  repo.save(r);return estado(r);
 }
 private static double angular(Ponto a,Ponto b){double lat1=Math.toRadians(a.latitude()),lat2=Math.toRadians(b.latitude()),dlat=lat2-lat1,dlon=Math.toRadians(b.longitude()-a.longitude());return 2*Math.asin(Math.min(1,Math.sqrt(Math.pow(Math.sin(dlat/2),2)+Math.cos(lat1)*Math.cos(lat2)*Math.pow(Math.sin(dlon/2),2))));}
 private static double direcao(Ponto a,Ponto b){double l1=Math.toRadians(a.latitude()),l2=Math.toRadians(b.latitude()),d=Math.toRadians(b.longitude()-a.longitude());return Math.atan2(Math.sin(d)*Math.cos(l2),Math.cos(l1)*Math.sin(l2)-Math.sin(l1)*Math.cos(l2)*Math.cos(d));}
 public static double distanciaMetros(List<Ponto> rota,Ponto p){double menor=Double.POSITIVE_INFINITY;for(int i=1;i<rota.size();i++){var a=rota.get(i-1);var b=rota.get(i);double ab=angular(a,b),ap=angular(a,p);double distancia;
  if(ab<1e-12)distancia=ap;else{double diferenca=direcao(a,p)-direcao(a,b);double projecao=Math.atan2(Math.sin(ap)*Math.cos(diferenca),Math.cos(ap));distancia=projecao<0?ap:projecao>ab?angular(b,p):Math.abs(Math.asin(Math.max(-1,Math.min(1,Math.sin(ap)*Math.sin(diferenca)))));}
  menor=Math.min(menor,distancia*6371000);}
  return menor;
 }
}
