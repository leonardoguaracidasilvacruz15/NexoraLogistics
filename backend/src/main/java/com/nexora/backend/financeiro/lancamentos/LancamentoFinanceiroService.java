package com.nexora.backend.financeiro.lancamentos;

import com.nexora.backend.contratacao.Contratacao;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.*;

@Service
public class LancamentoFinanceiroService {
  private final LancamentoFinanceiroRepository repo;
  public LancamentoFinanceiroService(LancamentoFinanceiroRepository repo) { this.repo=repo; }

  public record NovoLancamento(
      @NotBlank @Pattern(regexp="RECEITA|CUSTO|DESPESA|IMPOSTO|ATIVO|PASSIVO") String tipo,
      @NotBlank @Size(max=1000) String descricao,
      @NotNull @DecimalMin("0.01") @Digits(integer=12,fraction=2) BigDecimal valor,
      @NotNull @PastOrPresent LocalDate data, @NotNull UUID chave) {}
  public record Linha(Long id, String tipo, String descricao, BigDecimal valor, LocalDate data,
      String situacao, String origem, Long contratacaoId, boolean simulado) {}
  public record Relatorio(BigDecimal receitaBruta, BigDecimal custos, BigDecimal despesas,
      BigDecimal imposto, BigDecimal estornos, BigDecimal lucroPrejuizo, BigDecimal ativos,
      BigDecimal passivos, BigDecimal patrimonioLiquido, BigDecimal saldoCaixa) {}
  public record Balanco(Relatorio relatorio, List<Linha> historico) {}
  public record Receita(Long id, LocalDate data, String origem, String descricao, BigDecimal valor, boolean simulado) {}
  public record Despesa(Long id, LocalDate data, String descricao, String categoria, BigDecimal valor, boolean simulado) {}
  public record Mes(int mes, BigDecimal receitas, BigDecimal despesas) {}
  public record Fluxo(List<Receita> receitas, List<Despesa> despesas, List<Mes> resumoAnual,
      BigDecimal saldoInicial, BigDecimal saldoFinal) {}

  private Linha linha(LancamentoFinanceiro l) { return new Linha(l.id,l.tipo,l.descricao,l.valor,l.data,
      "CONFIRMADO",l.origem,l.contratacaoId,l.simulado); }

  @Transactional(propagation=Propagation.MANDATORY)
  public void registrarPagamento(Contratacao c) {
    // Pagamentos legados sem valor/data não são estimados nem inventados.
    if(c.getValor()==null || c.getPagamentoConfirmadoEm()==null) return;
    gravar("pagamento:"+c.getId(),"RECEITA","Pagamento da contratação #"+c.getId(),c.getValor(),
        c.getPagamentoConfirmadoEm().toLocalDate(),"PAGAMENTO",c.getId(),Boolean.TRUE.equals(c.getPagamentoSimulado()),null);
  }

  @Transactional(propagation=Propagation.MANDATORY)
  public void registrarEstorno(Contratacao c, Long estornoId, String autor) {
    gravar("estorno:"+estornoId,"ESTORNO","Estorno integral da contratação #"+c.getId(),c.getValor(),
        LocalDate.now(),"ESTORNO",c.getId(),true,autor);
  }

  private LancamentoFinanceiro gravar(String chave,String tipo,String descricao,BigDecimal valor,
      LocalDate data,String origem,Long contratacaoId,boolean simulado,String autor) {
    var existente=repo.findByChave(chave);
    if(existente.isPresent()) {
      var l=existente.get();
      if(!Objects.equals(l.tipo,tipo) || l.valor.compareTo(valor)!=0 || !Objects.equals(l.data,data)
          || !Objects.equals(l.descricao,descricao))
        throw new IllegalStateException("Esta chave já foi utilizada em outro lançamento.");
      return l;
    }
    var l=new LancamentoFinanceiro();l.chave=chave;l.tipo=tipo;l.descricao=descricao;
    l.valor=valor.setScale(2);l.data=data;l.origem=origem;l.contratacaoId=contratacaoId;
    l.simulado=simulado;l.criadoEm=LocalDateTime.now();l.criadoPor=autor;
    return repo.save(l);
  }

  @Transactional
  public Linha adicionar(NovoLancamento r,String autor) {
    return linha(gravar("manual:"+r.chave(),r.tipo(),r.descricao().trim(),r.valor(),r.data(),"MANUAL",null,true,autor));
  }

  private BigDecimal soma(List<LancamentoFinanceiro> lista,String tipo) {
    return lista.stream().filter(l->tipo.equals(l.tipo)).map(l->l.valor).reduce(BigDecimal.ZERO,(total, valor) -> total.add(valor));
  }
  private boolean saida(LancamentoFinanceiro l) {return Set.of("CUSTO","DESPESA","IMPOSTO","ESTORNO").contains(l.tipo);}
  private BigDecimal saldo(List<LancamentoFinanceiro> lista) {
    return lista.stream().map(l->"RECEITA".equals(l.tipo)?l.valor:saida(l)?l.valor.negate():BigDecimal.ZERO)
        .reduce(BigDecimal.ZERO,(total, valor) -> total.add(valor));
  }

  @Transactional(readOnly=true)
  public Balanco balanco() {
    var lista=repo.findAllByOrderByDataDescIdDesc();
    var receita=soma(lista,"RECEITA");var custos=soma(lista,"CUSTO");var despesas=soma(lista,"DESPESA");
    var imposto=soma(lista,"IMPOSTO");var estornos=soma(lista,"ESTORNO");var caixa=saldo(lista);
    var ativos=soma(lista,"ATIVO").add(caixa);var passivos=soma(lista,"PASSIVO");
    return new Balanco(new Relatorio(receita,custos,despesas,imposto,estornos,
        receita.subtract(custos).subtract(despesas).subtract(imposto).subtract(estornos),
        ativos,passivos,ativos.subtract(passivos),caixa),lista.stream().map(this::linha).toList());
  }

  @Transactional(readOnly=true)
  public Fluxo fluxo(int mes,int ano) {
    if(mes<1||mes>12||ano<2000||ano>2100)throw new IllegalArgumentException("Informe mês e ano válidos.");
    var inicio=LocalDate.of(ano,mes,1);var fim=inicio.plusMonths(1);
    var todas=repo.findAllByOrderByDataDescIdDesc();
    var periodo=todas.stream().filter(l->!l.data.isBefore(inicio)&&l.data.isBefore(fim)).toList();
    var receitas=periodo.stream().filter(l->"RECEITA".equals(l.tipo))
        .map(l->new Receita(l.id,l.data,l.origem,l.descricao,l.valor,l.simulado)).toList();
    var despesas=periodo.stream().filter(this::saida)
        .map(l->new Despesa(l.id,l.data,l.descricao,l.tipo,l.valor,l.simulado)).toList();
    var anual=new ArrayList<Mes>();
    for(int m=1;m<=12;m++) {
      final int numero=m;
      var lista=todas.stream().filter(l->l.data.getYear()==ano&&l.data.getMonthValue()==numero).toList();
      anual.add(new Mes(m,soma(lista,"RECEITA"),lista.stream().filter(this::saida).map(l->l.valor).reduce(BigDecimal.ZERO,(total, valor) -> total.add(valor))));
    }
    var anterior=saldo(todas.stream().filter(l->l.data.isBefore(inicio)).toList());
    return new Fluxo(receitas,despesas,anual,anterior,anterior.add(saldo(periodo)));
  }
}
