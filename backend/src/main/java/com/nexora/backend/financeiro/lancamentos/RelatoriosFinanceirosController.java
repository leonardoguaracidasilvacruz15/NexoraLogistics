package com.nexora.backend.financeiro.lancamentos;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
@RestController
@RequestMapping("/api/financeiro")
public class RelatoriosFinanceirosController {
  private final LancamentoFinanceiroService service;
  public RelatoriosFinanceirosController(LancamentoFinanceiroService service){this.service=service;}
  @GetMapping("/balanco-patrimonial")
  public LancamentoFinanceiroService.Balanco balanco(){return service.balanco();}
  @GetMapping("/fluxo-caixa")
  public LancamentoFinanceiroService.Fluxo fluxo(@RequestParam int mes,@RequestParam int ano){return service.fluxo(mes,ano);}
  @PostMapping("/balanco-patrimonial/lancamentos")
  public LancamentoFinanceiroService.Linha adicionar(@Valid @RequestBody LancamentoFinanceiroService.NovoLancamento r,Authentication auth){
    return service.adicionar(r,auth.getName());
  }
}
