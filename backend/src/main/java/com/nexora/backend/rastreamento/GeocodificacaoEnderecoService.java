package com.nexora.backend.rastreamento;
import java.net.*;
import java.net.http.*;
import java.nio.charset.StandardCharsets;
import java.text.Normalizer;
import java.time.*;
import java.util.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.ObjectMapper;
@Service
public class GeocodificacaoEnderecoService {
 public record Endereco(String logradouro,String numero,String bairro,String cidade,String uf,String cep){}
 public record Ponto(double latitude,double longitude){}
 private record Cache(Ponto ponto,Instant expira){}
 private final Map<String,Cache> cache=new HashMap<>();private long ultimaConsulta;
 private final HttpClient http=HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build();
 private final ObjectMapper json;private final String base;
 public GeocodificacaoEnderecoService(ObjectMapper json,@Value("${nexora.mapas.geocodificador:https://photon.komoot.io}") String base){this.json=json;this.base=base.replaceAll("/+$","");}
 private static String normalizar(String v){return Normalizer.normalize(v==null?"":v,Normalizer.Form.NFD).replaceAll("\\p{M}","").toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9 ]"," ").replaceAll("\\b(rua|avenida|travessa|estrada|rodovia|av|r|doutor|doutora|dr|dra)\\b"," ").replaceAll("\\s+"," ").trim();}
 private static double semelhanca(String a,String b){a=normalizar(a);b=normalizar(b);if(a.isBlank()||b.isBlank())return 0;int[] linha=new int[b.length()+1];for(int i=0;i<linha.length;i++)linha[i]=i;for(int i=1;i<=a.length();i++){int anterior=linha[0];linha[0]=i;for(int j=1;j<=b.length();j++){int salvo=linha[j];linha[j]=Math.min(Math.min(linha[j]+1,linha[j-1]+1),anterior+(a.charAt(i-1)==b.charAt(j-1)?0:1));anterior=salvo;}}return 1.0-(double)linha[b.length()]/Math.max(a.length(),b.length());}
 private static final Map<String,String> ESTADOS=Map.ofEntries(Map.entry("AC","Acre"),Map.entry("AL","Alagoas"),Map.entry("AP","Amapá"),Map.entry("AM","Amazonas"),Map.entry("BA","Bahia"),Map.entry("CE","Ceará"),Map.entry("DF","Distrito Federal"),Map.entry("ES","Espírito Santo"),Map.entry("GO","Goiás"),Map.entry("MA","Maranhão"),Map.entry("MT","Mato Grosso"),Map.entry("MS","Mato Grosso do Sul"),Map.entry("MG","Minas Gerais"),Map.entry("PA","Pará"),Map.entry("PB","Paraíba"),Map.entry("PR","Paraná"),Map.entry("PE","Pernambuco"),Map.entry("PI","Piauí"),Map.entry("RJ","Rio de Janeiro"),Map.entry("RN","Rio Grande do Norte"),Map.entry("RS","Rio Grande do Sul"),Map.entry("RO","Rondônia"),Map.entry("RR","Roraima"),Map.entry("SC","Santa Catarina"),Map.entry("SP","São Paulo"),Map.entry("SE","Sergipe"),Map.entry("TO","Tocantins"));
 private String texto(Map<?,?> p,String k){Object v=p.get(k);return v==null?"":v.toString();}
 protected Map<?,?> consultar(String consulta) throws Exception {
  long restante=1100-(System.nanoTime()-ultimaConsulta)/1_000_000;if(restante>0)Thread.sleep(restante);ultimaConsulta=System.nanoTime();
  var uri=URI.create(base+"/api/?q="+URLEncoder.encode(consulta,StandardCharsets.UTF_8)+"&limit=8&countrycode=BR");
  var request=HttpRequest.newBuilder(uri).timeout(Duration.ofSeconds(10)).header("User-Agent","Nexora-Logistics-Demo/1.0").header("Accept","application/json").GET().build();
  var response=http.send(request,HttpResponse.BodyHandlers.ofString());if(response.statusCode()!=200)throw new IllegalStateException("Geocodificador indisponível");return json.readValue(response.body(),Map.class);
 }
 private Ponto selecionar(Map<?,?> dados,Endereco e){
  Object lista=dados.get("features");if(!(lista instanceof List<?> resultados))return null;Ponto melhor=null;double scoreMelhor=0;
  for(Object item:resultados){if(!(item instanceof Map<?,?> feature)||!(feature.get("properties") instanceof Map<?,?> propriedades)||!(feature.get("geometry") instanceof Map<?,?> geometria)||!(geometria.get("coordinates") instanceof List<?> coords)||coords.size()<2||!(coords.get(0) instanceof Number lon)||!(coords.get(1) instanceof Number lat))continue;
   if(!"BR".equalsIgnoreCase(texto(propriedades,"countrycode"))||!Double.isFinite(lat.doubleValue())||!Double.isFinite(lon.doubleValue())||Math.abs(lat.doubleValue())>90||Math.abs(lon.doubleValue())>180)continue;
   String estado=texto(propriedades,"state"),esperado=ESTADOS.getOrDefault(e.uf()==null?"":e.uf().toUpperCase(Locale.ROOT),e.uf());if(!estado.isBlank()&&esperado!=null&&!normalizar(estado).equals(normalizar(esperado)))continue;
   String rua=texto(propriedades,"street");if(rua.isBlank()&&Set.of("street","house").contains(texto(propriedades,"type")))rua=texto(propriedades,"name");if(rua.isBlank()&&"highway".equals(texto(propriedades,"osm_key")))rua=texto(propriedades,"name");
   double similar=semelhanca(e.logradouro(),rua);if(similar<.80)continue;
   double score=similar*100;if(normalizar(texto(propriedades,"city")).contains(normalizar(e.cidade())))score+=15;
   String numero=texto(propriedades,"housenumber");if(!numero.isBlank()&&e.numero()!=null&&!e.numero().isBlank()){if(!normalizar(numero).equals(normalizar(e.numero())))continue;score+=50;}
   if(score>scoreMelhor){scoreMelhor=score;melhor=new Ponto(lat.doubleValue(),lon.doubleValue());}
  }return melhor;
 }
 public synchronized Ponto localizar(Endereco e){
  if(e==null||e.logradouro()==null||e.logradouro().isBlank()||e.cidade()==null||e.cidade().isBlank())throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_CONTENT,"O pedido precisa ter rua e cidade de coleta e entrega preenchidas.");
  String chave=normalizar(e.toString());var salvo=cache.get(chave);if(salvo!=null&&salvo.expira().isAfter(Instant.now())){if(salvo.ponto()!=null)return salvo.ponto();throw naoEncontrado();}
  try{String contexto=e.cidade()+", "+(e.uf()==null?"":e.uf())+", Brasil";Ponto p=selecionar(consultar(e.logradouro()+" "+(e.numero()==null?"":e.numero())+", "+contexto),e);if(p==null)p=selecionar(consultar(e.logradouro()+", "+contexto),e);
   if(cache.size()>1000)cache.clear();cache.put(chave,new Cache(p,Instant.now().plusSeconds(p==null?30:86400)));if(p==null)throw naoEncontrado();return p;
  }catch(ResponseStatusException ex){throw ex;}catch(InterruptedException ex){Thread.currentThread().interrupt();throw indisponivel();}catch(Exception ex){throw indisponivel();}
 }
 private ResponseStatusException naoEncontrado(){return new ResponseStatusException(HttpStatus.UNPROCESSABLE_CONTENT,"Não foi possível localizar a rua do pedido automaticamente. Confira rua, cidade e UF no cadastro da contratação.");}
 private ResponseStatusException indisponivel(){return new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,"A consulta de endereços está temporariamente indisponível. Tente atualizar o mapa em instantes.");}
}
