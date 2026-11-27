package com.nexora.backend.operacional.controller;

import com.nexora.backend.operacional.dto.OperacionalReboqueRequest;
import com.nexora.backend.operacional.dto.OperacionalReboqueResponse;
import com.nexora.backend.operacional.service.OperacionalReboquesService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/operacional/reboques")
public class OperacionalReboquesController {

  private final OperacionalReboquesService reboquesService;

  // =========================================================
  // CONSTRUTOR
  // =========================================================

  public OperacionalReboquesController(OperacionalReboquesService reboquesService) {
    this.reboquesService = reboquesService;
  }

  // =========================================================
  // LISTAR TODOS
  // =========================================================

  @GetMapping
  public ResponseEntity<List<OperacionalReboqueResponse>> listarTodos() {

    return ResponseEntity.ok(reboquesService.listarTodos());
  }

  // =========================================================
  // LISTAR POR STATUS
  // =========================================================

  @GetMapping("/status/{status}")
  public ResponseEntity<List<OperacionalReboqueResponse>> listarPorStatus(
      @PathVariable String status) {

    return ResponseEntity.ok(reboquesService.listarPorStatus(status));
  }

  // =========================================================
  // CONSULTAR POR ID
  // =========================================================

  @GetMapping("/{id}")
  public ResponseEntity<OperacionalReboqueResponse> buscarPorId(@PathVariable Long id) {

    return ResponseEntity.ok(reboquesService.buscarPorId(id));
  }

  // =========================================================
  // CADASTRAR
  // =========================================================

  @PostMapping
  public ResponseEntity<OperacionalReboqueResponse> cadastrar(
      @Valid @RequestBody OperacionalReboqueRequest request) {

    return ResponseEntity.status(HttpStatus.CREATED).body(reboquesService.cadastrar(request));
  }

  // =========================================================
  // EDITAR
  // =========================================================

  @PutMapping("/{id}")
  public ResponseEntity<OperacionalReboqueResponse> editar(
      @PathVariable Long id, @Valid @RequestBody OperacionalReboqueRequest request) {

    return ResponseEntity.ok(reboquesService.editar(id, request));
  }

  // =========================================================
  // VINCULAR SERVIÇO
  // =========================================================

  @PostMapping("/{id}/vincular/{servicoId}")
  public ResponseEntity<OperacionalReboqueResponse> vincular(
      @PathVariable Long id, @PathVariable Long servicoId) {

    return ResponseEntity.ok(reboquesService.vincularServico(id, servicoId));
  }

  // =========================================================
  // LIBERAR REBOQUE
  // =========================================================

  @PostMapping("/{id}/liberar")
  public ResponseEntity<OperacionalReboqueResponse> liberar(@PathVariable Long id) {

    return ResponseEntity.ok(reboquesService.liberar(id));
  }

  // =========================================================
  // INICIAR MANUTENÇÃO
  // =========================================================

  @PostMapping("/{id}/manutencao")
  public ResponseEntity<OperacionalReboqueResponse> manutencao(@PathVariable Long id) {

    return ResponseEntity.ok(reboquesService.enviarManutencao(id));
  }

  // =========================================================
  // FINALIZAR MANUTENÇÃO
  // =========================================================

  @PostMapping("/{id}/finalizar-manutencao")
  public ResponseEntity<OperacionalReboqueResponse> finalizarManutencao(@PathVariable Long id) {

    return ResponseEntity.ok(reboquesService.finalizarManutencao(id));
  }

  @GetMapping("/{id}/historico")
  public java.util.List<com.nexora.backend.operacional.service.OperacionalReboquesService.Historico>
      historico(@PathVariable Long id) {
    return reboquesService.historico(id);
  }
}
