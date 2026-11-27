package com.nexora.backend.operacional.controller;

import com.nexora.backend.operacional.dto.OperacionalMotoristaResponse;
import com.nexora.backend.operacional.service.OperacionalMotoristasService;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/operacional/motoristas")
public class OperacionalMotoristasController {

  private final OperacionalMotoristasService motoristasService;

  // =========================================================
  // CONSTRUTOR
  // =========================================================

  public OperacionalMotoristasController(OperacionalMotoristasService motoristasService) {
    this.motoristasService = motoristasService;
  }

  // =========================================================
  // LISTAR TODOS
  // =========================================================

  @GetMapping
  public ResponseEntity<List<OperacionalMotoristaResponse>> listarTodos() {

    return ResponseEntity.ok(motoristasService.listarTodos());
  }

  // =========================================================
  // MOTORISTAS EM ATENDIMENTO
  // =========================================================

  @GetMapping("/em-atendimento")
  public ResponseEntity<List<OperacionalMotoristaResponse>> listarEmAtendimento() {

    return ResponseEntity.ok(motoristasService.listarEmAtendimento());
  }

  // =========================================================
  // MOTORISTAS SEM ATENDIMENTO
  // =========================================================

  @GetMapping("/sem-atendimento")
  public ResponseEntity<List<OperacionalMotoristaResponse>> listarSemAtendimento() {

    return ResponseEntity.ok(motoristasService.listarSemAtendimento());
  }

  // =========================================================
  // BUSCAR MOTORISTA
  // =========================================================

  @GetMapping("/{motoristaId}")
  public ResponseEntity<OperacionalMotoristaResponse> buscarPorId(@PathVariable Long motoristaId) {

    return ResponseEntity.ok(motoristasService.buscarPorId(motoristaId));
  }

  // =========================================================
  // HISTÓRICO DO MOTORISTA
  // =========================================================

  @GetMapping("/{motoristaId}/historico")
  public ResponseEntity<List<OperacionalMotoristaResponse.HistoricoServico>> listarHistorico(
      @PathVariable Long motoristaId) {

    return ResponseEntity.ok(motoristasService.listarHistorico(motoristaId));
  }
}
