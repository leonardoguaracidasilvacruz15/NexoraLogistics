package com.nexora.backend.financeiro.painel;
import org.springframework.web.bind.annotation.*;
@RestController
@RequestMapping("/api/financeiro/painel")
public class PainelFinanceiroController {
  private final PainelFinanceiroService service;
  public PainelFinanceiroController(PainelFinanceiroService service){this.service=service;}
  @GetMapping public PainelFinanceiroService.Painel consultar(){return service.consultar();}
}
