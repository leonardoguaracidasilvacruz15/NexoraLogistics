package com.nexora.backend.rastreamento;
import com.nexora.backend.contratacao.ContratacaoRepository;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
@Service
public class PontosAutomaticosService {
 private final AcompanhamentoViagemService viagens;private final ContratacaoRepository contratacoes;private final GeocodificacaoEnderecoService geo;
 public PontosAutomaticosService(AcompanhamentoViagemService viagens,ContratacaoRepository contratacoes,GeocodificacaoEnderecoService geo){this.viagens=viagens;this.contratacoes=contratacoes;this.geo=geo;}
 public AcompanhamentoViagemService.Detalhe preparar(Long id,Long usuario){
  var d=viagens.motorista(id,usuario);if(d.pontos()!=null)return d;
  if(!java.util.Set.of("ACEITO","EM_VIAGEM").contains(d.status()))throw new ResponseStatusException(HttpStatus.CONFLICT,"A viagem já foi concluída e não possui pontos de percurso salvos.");
  var c=contratacoes.findById(d.contratacaoId()).orElseThrow();
  GeocodificacaoEnderecoService.Ponto inicio=null;
  try{inicio=geo.localizar(new GeocodificacaoEnderecoService.Endereco(c.getOrigemLogradouro(),c.getOrigemNumero(),c.getOrigemBairro(),c.getOrigemCidade(),c.getOrigemUf(),c.getOrigemCep()));}catch(ResponseStatusException ex){if(ex.getStatusCode().value()!=422)throw ex;}
  var fim=d.destinoPonto()!=null?new GeocodificacaoEnderecoService.Ponto(d.destinoPonto().latitude(),d.destinoPonto().longitude()):geo.localizar(new GeocodificacaoEnderecoService.Endereco(c.getDestinoLogradouro(),c.getDestinoNumero(),c.getDestinoBairro(),c.getDestinoCidade(),c.getDestinoUf(),c.getDestinoCep()));
  return viagens.salvarPontosAutomaticos(id,usuario,new AcompanhamentoViagemService.Pontos(inicio==null?null:inicio.latitude(),inicio==null?null:inicio.longitude(),fim.latitude(),fim.longitude()));
 }
}
