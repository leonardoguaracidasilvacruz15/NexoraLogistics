package com.nexora.backend.financeiro.controller;

import com.nexora.backend.financeiro.dto.FinanceiroClienteResponse;
import com.nexora.backend.financeiro.service.FinanceiroClientesService;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/financeiro/clientes")
public class FinanceiroClientesController {

  private final FinanceiroClientesService service;

  // =========================================================
  // CONSTRUTOR
  // =========================================================

  public FinanceiroClientesController(FinanceiroClientesService service) {
    this.service = service;
  }

  // =========================================================
  // LISTAR CLIENTES
  // =========================================================

  @GetMapping
  public ResponseEntity<List<FinanceiroClienteResponse>> listarClientes() {

    return ResponseEntity.ok(service.listarClientes());
  }
}
