package com.nexora.backend.operacional.controller;

import com.nexora.backend.operacional.dto.OperacionalServicoResponse;
import com.nexora.backend.operacional.service.OperacionalServicosService;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/operacional/servicos")
public class OperacionalServicosController {

  private final OperacionalServicosService servicosService;

  // =========================================================
  // CONSTRUTOR
  // =========================================================

  public OperacionalServicosController(OperacionalServicosService servicosService) {
    this.servicosService = servicosService;
  }

  // =========================================================
  // LISTAR TODOS OS SERVIÇOS
  // =========================================================

  @GetMapping
  public ResponseEntity<List<OperacionalServicoResponse>> listarTodos() {

    return ResponseEntity.ok(servicosService.listarTodos());
  }

  // =========================================================
  // LISTAR SERVIÇOS DISPONÍVEIS
  // =========================================================

  @GetMapping("/disponiveis")
  public ResponseEntity<List<OperacionalServicoResponse>> listarDisponiveis() {

    return ResponseEntity.ok(servicosService.listarDisponiveis());
  }

  // =========================================================
  // LISTAR ATENDIMENTOS EM ANDAMENTO
  // =========================================================

  @GetMapping("/atendimentos")
  public ResponseEntity<List<OperacionalServicoResponse>> listarAtendimentos() {

    return ResponseEntity.ok(servicosService.listarAtendimentos());
  }

  // =========================================================
  // BUSCAR DETALHES DE UM SERVIÇO
  // =========================================================

  @GetMapping("/{servicoId}")
  public ResponseEntity<OperacionalServicoResponse> buscarPorId(@PathVariable Long servicoId) {

    return ResponseEntity.ok(servicosService.buscarPorId(servicoId));
  }
}
