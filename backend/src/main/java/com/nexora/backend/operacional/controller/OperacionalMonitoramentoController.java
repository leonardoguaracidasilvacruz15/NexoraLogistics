package com.nexora.backend.operacional.controller;

import com.nexora.backend.operacional.dto.OperacionalMonitoramentoResponse;
import com.nexora.backend.operacional.service.OperacionalMonitoramentoService;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/operacional/monitoramento")
public class OperacionalMonitoramentoController {

  private final OperacionalMonitoramentoService monitoramentoService;

  // =========================================================
  // CONSTRUTOR
  // =========================================================

  public OperacionalMonitoramentoController(OperacionalMonitoramentoService monitoramentoService) {
    this.monitoramentoService = monitoramentoService;
  }

  // =========================================================
  // LISTAR ATENDIMENTOS ATIVOS
  // =========================================================

  @GetMapping
  public ResponseEntity<List<OperacionalMonitoramentoResponse>> listarAtivos() {

    return ResponseEntity.ok(monitoramentoService.listarAtivos());
  }

  // =========================================================
  // MONITORAR UM SERVIÇO ESPECÍFICO
  // =========================================================

  @GetMapping("/servico/{servicoId}")
  public ResponseEntity<OperacionalMonitoramentoResponse> buscarPorServico(
      @PathVariable Long servicoId) {

    return ResponseEntity.ok(monitoramentoService.buscarPorServico(servicoId));
  }
}
