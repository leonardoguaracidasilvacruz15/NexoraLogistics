package com.nexora.backend.financeiro.painel;
import com.nexora.backend.financeiro.lancamentos.LancamentoFinanceiroService;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import com.nexora.backend.contratacao.ContratacaoRepository;
import com.nexora.backend.financeiro.service.FinanceiroClientesService;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.Test;
class PainelFinanceiroServiceTests {
  LancamentoFinanceiroService.Linha linha(long id,String tipo,String valor,String data){
    return new LancamentoFinanceiroService.Linha(id,tipo,"Teste",new BigDecimal(valor),LocalDate.parse(data),"CONFIRMADO","MANUAL",null,true);
  }
  @Test void graficoMantemSeisMesesConsecutivosAoCruzarAno(){
    var lancamentos=mock(LancamentoFinanceiroService.class);var contratacoes=mock(ContratacaoRepository.class);var clientes=mock(FinanceiroClientesService.class);
    var z=BigDecimal.ZERO;
    when(lancamentos.balanco()).thenReturn(new LancamentoFinanceiroService.Balanco(
        new LancamentoFinanceiroService.Relatorio(z,z,z,z,z,z,z,z,z,new BigDecimal("1124")),
        List.of(linha(1,"RECEITA","100","2027-01-05"),linha(2,"DESPESA","20","2027-01-04"),
        linha(3,"RECEITA","50","2026-12-15"),linha(4,"CUSTO","5","2026-08-02"),linha(5,"RECEITA","999","2026-07-31"))));
    when(contratacoes.findAllByOrderByCriadoEmDesc()).thenReturn(List.of());when(clientes.listarClientes()).thenReturn(List.of());
    var painel=new PainelFinanceiroService(lancamentos,contratacoes,clientes).calcular(LocalDate.of(2027,1,18));
    assertEquals(6,painel.grafico().size());assertEquals(8,painel.grafico().getFirst().mes());assertEquals(2026,painel.grafico().getFirst().ano());
    assertEquals(1,painel.grafico().getLast().mes());assertEquals(2027,painel.grafico().getLast().ano());
    assertEquals(0,new BigDecimal("100").compareTo(painel.receitasMes()));assertEquals(0,new BigDecimal("20").compareTo(painel.despesasMes()));
    assertEquals(0,new BigDecimal("50").compareTo(painel.grafico().get(4).entradas()));
    assertEquals(0,new BigDecimal("5").compareTo(painel.grafico().getFirst().saidas()));
    assertEquals(0,new BigDecimal("1124").compareTo(painel.saldoAtual()));
    assertEquals(0,painel.contasReceber().signum());assertTrue(painel.servicosLiberacao().isEmpty());
  }
}
