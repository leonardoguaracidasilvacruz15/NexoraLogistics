package com.nexora.backend.financeiro.painel;
import com.nexora.backend.financeiro.lancamentos.LancamentoFinanceiroService;
import com.nexora.backend.contratacao.ContratacaoRepository;
import com.nexora.backend.financeiro.service.FinanceiroClientesService;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PainelFinanceiroService {
  private final LancamentoFinanceiroService lancamentos;
  private final ContratacaoRepository contratacoes;
  private final FinanceiroClientesService clientes;
  public PainelFinanceiroService(LancamentoFinanceiroService lancamentos,ContratacaoRepository contratacoes,FinanceiroClientesService clientes){
    this.lancamentos=lancamentos;this.contratacoes=contratacoes;this.clientes=clientes;
  }
  public record Mes(int mes,int ano,BigDecimal entradas,BigDecimal saidas) {}
  public record Servico(Long id,String clienteNome,BigDecimal valor) {}
  public record Painel(BigDecimal receitasMes,BigDecimal despesasMes,BigDecimal saldoAtual,
      BigDecimal contasReceber,BigDecimal estornosPendentes,List<Mes> grafico,
      List<LancamentoFinanceiroService.Linha> movimentacoes,List<Servico> servicosLiberacao,
      LocalDate atualizadoEm) {}
  private BigDecimal soma(List<LancamentoFinanceiroService.Linha> lista,boolean entrada){
    return lista.stream().filter(l->entrada?"RECEITA".equals(l.tipo()):Set.of("CUSTO","DESPESA","IMPOSTO","ESTORNO").contains(l.tipo()))
        .map(linha -> linha.valor()).reduce(BigDecimal.ZERO,(total, valor) -> total.add(valor));
  }
  @Transactional(readOnly=true)
  public Painel consultar(){return calcular(LocalDate.now());}
  // Data explícita permite verificar a passagem de ano no gráfico sem depender do relógio do teste.
  Painel calcular(LocalDate hoje){
    var balanco=lancamentos.balanco();var historico=balanco.historico();var atual=YearMonth.from(hoje);
    var periodo=historico.stream().filter(l->YearMonth.from(l.data()).equals(atual)).toList();
    var grafico=new ArrayList<Mes>();
    for(int i=5;i>=0;i--){var mes=atual.minusMonths(i);var linhas=historico.stream().filter(l->YearMonth.from(l.data()).equals(mes)).toList();
      grafico.add(new Mes(mes.getMonthValue(),mes.getYear(),soma(linhas,true),soma(linhas,false)));}
    var todas=contratacoes.findAllByOrderByCriadoEmDesc();
    var receber=todas.stream().filter(c->"AGUARDANDO_PAGAMENTO".equals(c.getStatus()))
        .map(c->c.getValor()).filter(Objects::nonNull).reduce(BigDecimal.ZERO,(total, valor) -> total.add(valor));
    var estornos=todas.stream().filter(c->"SOLICITACAO_RECEBIDA".equals(c.getEstornoStatus()))
        .map(c->c.getValor()).filter(Objects::nonNull).reduce(BigDecimal.ZERO,(total, valor) -> total.add(valor));
    var nomes=clientes.listarClientes().stream().collect(Collectors.toMap(c->c.getId(),c->c.getNome()));
    var servicos=todas.stream().filter(c->"PAGAMENTO_CONFIRMADO".equals(c.getStatus())
        && !Set.of("SOLICITACAO_RECEBIDA","ESTORNO_CONFIRMADO").contains(Objects.toString(c.getEstornoStatus(),"")))
        .limit(4).map(c->new Servico(c.getId(),nomes.getOrDefault(c.getClienteId(),"Cliente #"+c.getClienteId()),c.getValor())).toList();
    return new Painel(soma(periodo,true),soma(periodo,false),balanco.relatorio().saldoCaixa(),receber,estornos,
        grafico,historico.stream().limit(6).toList(),servicos,hoje);
  }
}
