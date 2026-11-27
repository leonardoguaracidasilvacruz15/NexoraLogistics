package com.nexora.backend.operacional.controller;

import com.nexora.backend.operacional.dto.OperacionalOcorrenciaRequest;
import com.nexora.backend.operacional.dto.OperacionalOcorrenciaResponse;
import com.nexora.backend.operacional.service.OperacionalOcorrenciasService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/operacional/ocorrencias")
public class OperacionalOcorrenciasController {

  private final OperacionalOcorrenciasService ocorrenciasService;

  // =========================================================
  // CONSTRUTOR
  // =========================================================

  public OperacionalOcorrenciasController(OperacionalOcorrenciasService ocorrenciasService) {
    this.ocorrenciasService = ocorrenciasService;
  }

  // =========================================================
  // LISTAR TODAS
  // =========================================================

  @GetMapping
  public ResponseEntity<List<OperacionalOcorrenciaResponse>> listarTodas() {

    return ResponseEntity.ok(ocorrenciasService.listarTodas());
  }

  // =========================================================
  // FILTRAR POR STATUS
  // =========================================================

  @GetMapping("/status/{status}")
  public ResponseEntity<List<OperacionalOcorrenciaResponse>> listarPorStatus(
      @PathVariable String status) {

    return ResponseEntity.ok(ocorrenciasService.listarPorStatus(status));
  }

  // =========================================================
  // BUSCAR POR ID
  // =========================================================

  @GetMapping("/{id}")
  public ResponseEntity<OperacionalOcorrenciaResponse> buscarPorId(@PathVariable Long id) {

    return ResponseEntity.ok(ocorrenciasService.buscarPorId(id));
  }

  // =========================================================
  // REGISTRAR OCORRÊNCIA
  // =========================================================

  @PostMapping
  public ResponseEntity<OperacionalOcorrenciaResponse> registrar(
      @Valid @RequestBody OperacionalOcorrenciaRequest request, Authentication authentication) {

    Long usuarioId = ocorrenciasService.buscarUsuarioId(authentication.getName());

    return ResponseEntity.status(HttpStatus.CREATED)
        .body(ocorrenciasService.registrar(usuarioId, request));
  }

  // =========================================================
  // INICIAR TRATAMENTO
  // =========================================================

  @PostMapping("/{id}/iniciar")
  public ResponseEntity<OperacionalOcorrenciaResponse> iniciarTratamento(@PathVariable Long id) {

    return ResponseEntity.ok(ocorrenciasService.iniciarTratamento(id));
  }

  // =========================================================
  // RESOLVER
  // =========================================================

  @PostMapping("/{id}/resolver")
  public ResponseEntity<OperacionalOcorrenciaResponse> resolver(@PathVariable Long id) {

    return ResponseEntity.ok(ocorrenciasService.resolver(id));
  }

  // =========================================================
  // REABRIR
  // =========================================================

  @PostMapping("/{id}/reabrir")
  public ResponseEntity<OperacionalOcorrenciaResponse> reabrir(@PathVariable Long id) {

    return ResponseEntity.ok(ocorrenciasService.reabrir(id));
  }

  @PostMapping("/{id}/responder")
  public OperacionalOcorrenciaResponse responder(
      @PathVariable Long id,
      @Valid @RequestBody
          com.nexora.backend.operacional.dto.OperacionalOcorrenciaAcaoRequest.Resposta r,
      Authentication a) {
    return ocorrenciasService.responder(id, r.mensagem(), a.getName());
  }

  @PatchMapping("/{id}/status")
  public OperacionalOcorrenciaResponse status(
      @PathVariable Long id,
      @Valid @RequestBody
          com.nexora.backend.operacional.dto.OperacionalOcorrenciaAcaoRequest.Status r,
      Authentication a) {
    return ocorrenciasService.atualizarStatus(id, r.status(), a.getName());
  }

  @PostMapping("/{id}/encaminhar-reboque")
  public OperacionalOcorrenciaResponse reboque(@PathVariable Long id, Authentication a) {
    return ocorrenciasService.encaminharReboque(id, a.getName());
  }
}
