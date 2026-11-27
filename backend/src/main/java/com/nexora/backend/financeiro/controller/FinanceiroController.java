package com.nexora.backend.financeiro.controller;

import com.nexora.backend.financeiro.dto.FinanceiroContratacaoResponse;
import com.nexora.backend.financeiro.dto.FinanceiroRequest;
import com.nexora.backend.financeiro.dto.FinanceiroResponse;
import com.nexora.backend.financeiro.service.FinanceiroService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/financeiro")
public class FinanceiroController {

  private final FinanceiroService financeiroService;

  // =========================================================
  // CONSTRUTOR
  // =========================================================

  public FinanceiroController(FinanceiroService financeiroService) {
    this.financeiroService = financeiroService;
  }

  // =========================================================
  // LISTAR CONTRATAÇÕES
  // =========================================================

  @GetMapping("/contratacoes")
  public ResponseEntity<List<FinanceiroContratacaoResponse>> listarContratacoes() {

    return ResponseEntity.ok(financeiroService.listarContratacoes());
  }

  // =========================================================
  // ANALISAR CONTRATAÇÃO
  // =========================================================

  @PostMapping("/aprovar-e-liberar")
  public ResponseEntity<FinanceiroResponse> aprovarELiberar(@Valid @RequestBody FinanceiroRequest request){return ResponseEntity.ok(financeiroService.aprovarELiberar(request));}

  @PostMapping("/analisar")
  public ResponseEntity<FinanceiroResponse> analisar(
      @Valid @RequestBody FinanceiroRequest request) {

    return ResponseEntity.ok(financeiroService.analisar(request));
  }

  // =========================================================
  // LIBERAR PAGAMENTO
  // =========================================================

  @PostMapping("/definir-valor/{contratacaoId}")
  public ResponseEntity<FinanceiroResponse> definirValor(@PathVariable Long contratacaoId,
      @Valid @RequestBody com.nexora.backend.financeiro.dto.DefinirValorRequest request) {
    return ResponseEntity.ok(financeiroService.definirValor(contratacaoId, request.valor()));
  }

  @PostMapping("/liberar-pagamento/{contratacaoId}")
  public ResponseEntity<FinanceiroResponse> liberarPagamento(@PathVariable Long contratacaoId) {

    return ResponseEntity.ok(financeiroService.liberarPagamento(contratacaoId));
  }

  // =========================================================
  // CONFIRMAR PAGAMENTO
  // =========================================================

  @PostMapping("/confirmar-pagamento/{contratacaoId}")
  public ResponseEntity<FinanceiroResponse> confirmarPagamento(@PathVariable Long contratacaoId) {

    return ResponseEntity.ok(financeiroService.confirmarPagamento(contratacaoId));
  }

  // =========================================================
  // LIBERAR ORDEM DE SERVIÇO
  // =========================================================

  @PostMapping("/liberar-ordem-servico/{contratacaoId}")
  public ResponseEntity<FinanceiroResponse> liberarOrdemServico(@PathVariable Long contratacaoId) {

    return ResponseEntity.ok(financeiroService.liberarOrdemServico(contratacaoId));
  }
}
