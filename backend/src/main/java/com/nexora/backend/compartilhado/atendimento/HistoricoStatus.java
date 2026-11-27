package com.nexora.backend.compartilhado.atendimento;
import java.util.Objects;
public final class HistoricoStatus {
  private HistoricoStatus(){}
  public static String normalizar(String s){if(s==null)return "";return switch(s.trim()){case "ABERTA"->"ATENCAO";case "RESOLVIDA"->"RESOLVIDO";default->s.trim();};}
  public static boolean iguais(String a,String b){return Objects.equals(normalizar(a),normalizar(b));}
  public static boolean relevante(AtendimentoEvento e){
    if(!"STATUS".equals(e.getAcao()))return true;
    String[] partes=e.getMensagem().split("→",-1);
    return partes.length!=2 || !iguais(partes[0],partes[1]);
  }
}
