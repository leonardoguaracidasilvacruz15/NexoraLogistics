package com.nexora.backend;
import static org.junit.jupiter.api.Assertions.*;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import com.nexora.backend.rastreamento.GeocodificacaoEnderecoService;
import tools.jackson.databind.ObjectMapper;
@EnabledIfEnvironmentVariable(named="NEXORA_TESTAR_ENDERECOS_PROJETO",matches="true")
class GeocodificacaoEnderecosProjetoIT {
 @Test void reconheceColetaEEntregaDoPrintNoPhotonReal(){
  var geo=new GeocodificacaoEnderecoService(new ObjectMapper(),"https://photon.komoot.io");
  var origem=geo.localizar(new GeocodificacaoEnderecoService.Endereco("Rua General Juarez Pereira Gomes","194","Parque Alvorada","Duque de Caxias","RJ",""));
  var destino=geo.localizar(new GeocodificacaoEnderecoService.Endereco("Rua Álvaro Lins","200","Parque Vitória","Duque de Caxias","RJ",""));
  for(var p:java.util.List.of(origem,destino)){assertTrue(p.latitude()>-23&&p.latitude()<-22.5);assertTrue(p.longitude()>-43.7&&p.longitude()<-43);}
  assertNotEquals(origem,destino);System.out.println("Coleta e entrega do projeto reconhecidas pelo Photon real. Nenhum registro do banco foi alterado.");
 }
}
