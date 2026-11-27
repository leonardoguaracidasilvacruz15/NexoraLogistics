package com.nexora.backend.financeiro.controller;

import com.nexora.backend.financeiro.dto.FinanceiroMotoristaResponse;
import com.nexora.backend.financeiro.service.FinanceiroMotoristasService;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/financeiro/motoristas")
public class FinanceiroMotoristasController {

  private final FinanceiroMotoristasService service;

  // =========================================================
  // CONSTRUTOR
  // =========================================================

  public FinanceiroMotoristasController(FinanceiroMotoristasService service) {
    this.service = service;
  }

  // =========================================================
  // LISTAR MOTORISTAS
  // =========================================================

  @GetMapping
  public ResponseEntity<List<FinanceiroMotoristaResponse>> listarMotoristas() {

    return ResponseEntity.ok(service.listarMotoristas());
  }

  @GetMapping("/{motoristaId}")
  public ResponseEntity<com.nexora.backend.financeiro.dto.FinanceiroMotoristaDetalheResponse>
      buscarMotorista(@org.springframework.web.bind.annotation.PathVariable Long motoristaId) {
    return ResponseEntity.ok(service.buscarMotorista(motoristaId));
  }
}
