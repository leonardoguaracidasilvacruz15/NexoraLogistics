package com.nexora.backend;
import static org.junit.jupiter.api.Assertions.*;
import java.util.*;
import org.junit.jupiter.api.Test;
import com.nexora.backend.rastreamento.GeocodificacaoEnderecoService;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.ObjectMapper;
class GeocodificacaoEnderecoTests {
 static class Provedor extends GeocodificacaoEnderecoService {
  int consultas;Map<?,?> resposta;
  Provedor(Map<?,?> resposta){super(new ObjectMapper(),"https://example.invalid");this.resposta=resposta;}
  @Override protected Map<?,?> consultar(String q){consultas++;return resposta;}
 }
 private Map<?,?> resultado(String tipo,String nome,String estado){return Map.of("features",List.of(Map.of("properties",Map.of("type",tipo,"name",nome,"countrycode","BR","state",estado,"city","Campos Elyseos"),"geometry",Map.of("coordinates",List.of(-43.31732,-22.71841)))));}
 private GeocodificacaoEnderecoService.Endereco endereco(){return new GeocodificacaoEnderecoService.Endereco("Rua General Juarez Pereira Gomes","20","Parque Alvorada","Duque de Caxias","RJ","25000000");}
 @Test void aceitaRuaComVariacaoDeGrafiaEDistritoESalvaCache(){var p=new Provedor(resultado("street","Rua General Juarez Pereira Gomez","Rio de Janeiro"));var a=p.localizar(endereco());assertEquals(-22.71841,a.latitude());assertEquals(a,p.localizar(endereco()));assertEquals(1,p.consultas);}
 @Test void naoUsaCentroDaCidadeComoSeFosseEnderecoDaEntrega(){var p=new Provedor(resultado("city","Duque de Caxias","Rio de Janeiro"));assertEquals(422,assertThrows(ResponseStatusException.class,()->p.localizar(endereco())).getStatusCode().value());assertThrows(ResponseStatusException.class,()->p.localizar(endereco()));assertEquals(2,p.consultas);}
 @Test void naoAceitaRuaDeOutroEstado(){var p=new Provedor(resultado("street","Rua General Juarez Pereira Gomes","São Paulo"));assertEquals(422,assertThrows(ResponseStatusException.class,()->p.localizar(endereco())).getStatusCode().value());}

 @Test void reconheceAlvaroLinsComTituloDoutorSemTrocarPorPauloLins(){
  var e=new GeocodificacaoEnderecoService.Endereco("Rua Álvaro Lins","200","Parque Vitória","Duque de Caxias","RJ","");
  var p=new Provedor(resultado("street","Rua Doutor Álvaro Lins","Rio de Janeiro"));assertEquals(-22.71841,p.localizar(e).latitude());
  var outraRua=new Provedor(resultado("street","Rua Paulo Lins","Rio de Janeiro"));assertEquals(422,assertThrows(ResponseStatusException.class,()->outraRua.localizar(e)).getStatusCode().value());
 }
}
