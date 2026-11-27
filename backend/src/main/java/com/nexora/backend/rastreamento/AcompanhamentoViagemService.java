package com.nexora.backend.rastreamento;
import com.nexora.backend.motorista.servicos.*;
import com.nexora.backend.motorista.cadastro.CadastroMotoristaRepository;
import com.nexora.backend.contratacao.*;
import com.nexora.backend.cliente.cadastro.ClienteRepository;
import com.nexora.backend.autenticacao.repository.UsuarioAuthRepository;
import jakarta.validation.constraints.*;
import java.time.*;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional(readOnly=true)
public class AcompanhamentoViagemService {
  private final ServicosRepository servicos;
  private final CadastroMotoristaRepository motoristas;
  private final ContratacaoRepository contratacoes;
  private final ViagemRegistroRepository registros;
  private final ClienteRepository clientes;
  private final UsuarioAuthRepository usuarios;
  private final RastreamentoRepository posicoes;
  private final LocalizacaoService localidades;
  private final com.nexora.backend.notificacoes.NotificacoesService notificacoes;
  public AcompanhamentoViagemService(ServicosRepository s,CadastroMotoristaRepository m,
      ContratacaoRepository c,ViagemRegistroRepository r,ClienteRepository cl,
      UsuarioAuthRepository u,RastreamentoRepository p,LocalizacaoService l,com.nexora.backend.notificacoes.NotificacoesService n) {
    servicos=s;motoristas=m;contratacoes=c;registros=r;clientes=cl;usuarios=u;posicoes=p;localidades=l;notificacoes=n;
  }
  public enum Marco { CHEGADA_ORIGEM, SAIDA_ORIGEM, CHEGADA_DESTINO, SAIDA_DESTINO }
  public record Pontos(@NotNull @DecimalMin("-90") @DecimalMax("90") Double origemLatitude,
      @NotNull @DecimalMin("-180") @DecimalMax("180") Double origemLongitude,
      @NotNull @DecimalMin("-90") @DecimalMax("90") Double destinoLatitude,
      @NotNull @DecimalMin("-180") @DecimalMax("180") Double destinoLongitude) {}
  public record Destino(@NotNull @DecimalMin("-90") @DecimalMax("90") Double latitude,
      @NotNull @DecimalMin("-180") @DecimalMax("180") Double longitude) {}
  public record Horarios(OffsetDateTime chegadaOrigem,OffsetDateTime saidaOrigem,
      OffsetDateTime chegadaDestino,OffsetDateTime saidaDestino) {}
  public record Detalhe(Long servicoId,Long contratacaoId,String status,String etapa,
      String origemEndereco,String destinoEndereco,Pontos pontos,Horarios horarios,Destino destinoPonto,String avisoLocalizacao) {}
  // DTO publico deliberadamente sem GPS exato, telefone pessoal, documentos ou identificador interno do motorista.
  public record Cliente(Long contratacaoId,String motoristaNome,String status,String etapa,
      String localizacao,LocalDateTime localizacaoAtualizadaEm,boolean localizacaoRecente,Horarios horarios) {}
  private ResponseStatusException ausente(){return new ResponseStatusException(HttpStatus.NOT_FOUND,"Viagem não encontrada.");}
  private Servicos proprio(Long id,Long usuarioId,boolean lock){
    var m=motoristas.findByUsuarioId(usuarioId).orElseThrow(this::ausente);
    var s=(lock?servicos.bloquearPorId(id):servicos.findById(id)).orElseThrow(this::ausente);
    if(!Objects.equals(m.getId(),s.getMotoristaId()))throw ausente();
    return s;
  }
  private ViagemRegistro registro(Long id){return registros.findById(id).orElseGet(()->{var r=new ViagemRegistro();r.servicoId=id;return r;});}
  private boolean ativo(Servicos s){return Set.of("ACEITO","EM_VIAGEM").contains(s.getStatus());}
  private void exigirAtivo(Servicos s){if(!ativo(s))throw new IllegalStateException("A viagem não está ativa.");}
  private Horarios horarios(ViagemRegistro r){return new Horarios(r.chegadaOrigem,r.saidaOrigem,r.chegadaDestino,r.saidaDestino);}
  private String etapa(ViagemRegistro r){
    if(r.saidaDestino!=null)return "ENTREGA_CONCLUIDA";
    if(r.chegadaDestino!=null)return "NO_DESTINO";
    if(r.saidaOrigem!=null)return "EM_TRANSPORTE";
    if(r.chegadaOrigem!=null)return "NA_COLETA";
    return "AGUARDANDO_COLETA";
  }
  private String endereco(Contratacao c,boolean origem){
    return origem?c.getOrigemLogradouro()+", "+c.getOrigemNumero()+" - "+c.getOrigemBairro()+", "+c.getOrigemCidade()+"/"+c.getOrigemUf():
      c.getDestinoLogradouro()+", "+c.getDestinoNumero()+" - "+c.getDestinoBairro()+", "+c.getDestinoCidade()+"/"+c.getDestinoUf();
  }
  private Detalhe detalhe(Servicos s,ViagemRegistro r){
    var c=contratacoes.findById(s.getContratacaoId()).orElseThrow(this::ausente);
    Pontos p=r.origemLatitude==null?null:new Pontos(r.origemLatitude,r.origemLongitude,r.destinoLatitude,r.destinoLongitude);
    return new Detalhe(s.getId(),c.getId(),s.getStatus(),("CONCLUIDO".equals(s.getStatus())?"ENTREGA_CONCLUIDA":etapa(r)),endereco(c,true),endereco(c,false),p,horarios(r),r.destinoLatitude==null?null:new Destino(r.destinoLatitude,r.destinoLongitude),r.origemLatitude==null&&r.destinoLatitude!=null?"A coleta não foi localizada pelo endereço cadastrado. Exibindo o percurso da posição GPS atual até a entrega.":null);
  }
  public Detalhe motorista(Long id,Long usuarioId){var s=proprio(id,usuarioId,false);return detalhe(s,registro(id));}
  public Detalhe interno(Long id){var s=servicos.findById(id).orElseThrow(this::ausente);return detalhe(s,registro(id));}
  @Transactional
  public Detalhe pontos(Long id,Long usuarioId,Pontos p){
    var s=proprio(id,usuarioId,true);exigirAtivo(s);var r=registro(id);
    if(r.chegadaOrigem!=null)throw new IllegalStateException("Os pontos não podem mudar após a chegada à coleta.");
    double[] valores={p.origemLatitude(),p.origemLongitude(),p.destinoLatitude(),p.destinoLongitude()};
    for(double valor:valores)if(!Double.isFinite(valor))throw new IllegalArgumentException("Coordenadas inválidas.");
    r.origemLatitude=p.origemLatitude();r.origemLongitude=p.origemLongitude();
    r.destinoLatitude=p.destinoLatitude();r.destinoLongitude=p.destinoLongitude();
    registros.save(r);return detalhe(s,r);
  }
  @Transactional
  public Detalhe salvarPontosAutomaticos(Long id,Long usuarioId,Pontos p){
    var s=proprio(id,usuarioId,true);exigirAtivo(s);var r=registro(id);
    if(r.origemLatitude==null){r.origemLatitude=p.origemLatitude();r.origemLongitude=p.origemLongitude();}
    if(r.destinoLatitude==null){r.destinoLatitude=p.destinoLatitude();r.destinoLongitude=p.destinoLongitude();}
    registros.save(r);return detalhe(s,r);
  }
  @Transactional
  public Detalhe definirDestino(Long id,Long usuarioId,Destino ponto){
    var s=proprio(id,usuarioId,true);exigirAtivo(s);var r=registro(id);
    if(!Double.isFinite(ponto.latitude())||!Double.isFinite(ponto.longitude())||Math.abs(ponto.latitude())>90||Math.abs(ponto.longitude())>180)throw new IllegalArgumentException("Destino inválido.");
    boolean igual=Objects.equals(r.destinoLatitude,ponto.latitude())&&Objects.equals(r.destinoLongitude,ponto.longitude());
    if(r.destinoLatitude!=null&&r.chegadaOrigem!=null&&!igual)throw new IllegalStateException("O destino já definido não pode mudar após a chegada à coleta.");
    r.destinoLatitude=ponto.latitude();r.destinoLongitude=ponto.longitude();registros.save(r);return detalhe(s,r);
  }
  @Transactional
  public Detalhe registrar(Long id,Long usuarioId,Marco marco){
    var s=proprio(id,usuarioId,true);var r=registro(id);
    OffsetDateTime existente=switch(marco){case CHEGADA_ORIGEM->r.chegadaOrigem;case SAIDA_ORIGEM->r.saidaOrigem;
      case CHEGADA_DESTINO->r.chegadaDestino;case SAIDA_DESTINO->r.saidaDestino;};
    // Reenvio apos falha de rede nao altera o horario original nem duplica a acao.
    if(existente!=null)return detalhe(s,r);
    exigirAtivo(s);
    if(marco!=Marco.CHEGADA_ORIGEM && (switch(marco){case SAIDA_ORIGEM->r.chegadaOrigem;
      case CHEGADA_DESTINO->r.saidaOrigem;case SAIDA_DESTINO->r.chegadaDestino;default->null;})==null)
      throw new IllegalStateException("Registre a etapa anterior antes de continuar.");
    var agora=OffsetDateTime.now(ZoneOffset.UTC).truncatedTo(java.time.temporal.ChronoUnit.MICROS);
    switch(marco){case CHEGADA_ORIGEM->r.chegadaOrigem=agora;case SAIDA_ORIGEM->r.saidaOrigem=agora;
      case CHEGADA_DESTINO->r.chegadaDestino=agora;case SAIDA_DESTINO->r.saidaDestino=agora;}
    registros.save(r);
    var c=contratacoes.findById(s.getContratacaoId()).orElseThrow(this::ausente);
    boolean fim=marco==Marco.SAIDA_DESTINO;
    s.setStatus(fim?"CONCLUIDO":"EM_VIAGEM");s.setAtualizadoEm(LocalDateTime.now());servicos.save(s);
    c.setStatus(fim?"CONCLUIDO":"EM_VIAGEM");c.setAtualizadoEm(LocalDateTime.now());contratacoes.save(c);
    if(fim){
      String chave="viagem-concluida:"+s.getId();
      notificacoes.cliente(c.getClienteId(),chave,"Entrega concluída","A entrega do pedido #"+c.getId()+" foi concluída. Consulte os horários registrados.","/PerfilCliente/Rastreamento");
      notificacoes.setor("OPERACIONAL",chave,"Viagem concluída","O serviço #"+s.getId()+" foi concluído pelo motorista.","/PerfilSetorOper/servicos");
    }
    if(fim)posicoes.findByContratacaoId(c.getId()).ifPresent(p->{p.setStatus("CONCLUIDO");posicoes.save(p);});
    return detalhe(s,r);
  }
  public Cliente clienteAtual(Long usuarioId){
    var cl=clientes.findByUsuarioId(usuarioId).orElseThrow(this::ausente);
    var c=contratacoes.findFirstByClienteIdAndStatusInOrderByAtualizadoEmDesc(cl.getId(),List.of("MOTORISTA_DESIGNADO","EM_VIAGEM"))
      .or(()->contratacoes.findFirstByClienteIdAndStatusInOrderByAtualizadoEmDesc(cl.getId(),List.of("CONCLUIDO"))).orElseThrow(this::ausente);
    var s=servicos.findByContratacaoId(c.getId()).orElseThrow(this::ausente);
    var m=motoristas.findById(s.getMotoristaId()).orElseThrow(this::ausente);
    var u=usuarios.findById(m.getUsuarioId()).orElseThrow(this::ausente);
    var r=registro(s.getId());
    var p=posicoes.findByContratacaoId(c.getId()).filter(v->Objects.equals(v.getMotoristaId(),m.getId())).orElse(null);
    boolean recente=p!=null&&p.getAtualizadoEm()!=null&& !p.getAtualizadoEm().isBefore(LocalDateTime.now().minusMinutes(2))
      && !p.getAtualizadoEm().isAfter(LocalDateTime.now());
    String local=p==null?"Aguardando localização do motorista":localidades.obterLocalizacaoAproximada(p.getLatitude(),p.getLongitude());
    return new Cliente(c.getId(),u.getNome(),s.getStatus(),("CONCLUIDO".equals(s.getStatus())?"ENTREGA_CONCLUIDA":etapa(r)),local,p==null?null:p.getAtualizadoEm(),recente,horarios(r));
  }
}
