package com.nexora.backend.operacional.controller;

import com.nexora.backend.operacional.dto.OperacionalSetorRequest;
import com.nexora.backend.operacional.dto.OperacionalSetorResponse;
import com.nexora.backend.operacional.service.OperacionalSetoresService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/operacional/comunicacoes")
public class OperacionalSetoresController {

  private final OperacionalSetoresService setoresService;

  // =========================================================
  // CONSTRUTOR
  // =========================================================

  public OperacionalSetoresController(OperacionalSetoresService setoresService) {
    this.setoresService = setoresService;
  }

  // =========================================================
  // ENVIAR MENSAGEM
  // =========================================================

  @PostMapping
  public ResponseEntity<OperacionalSetorResponse> enviar(
      @Valid @RequestBody OperacionalSetorRequest request, Authentication authentication) {

    return ResponseEntity.status(HttpStatus.CREATED)
        .body(setoresService.enviar(authentication.getName(), request));
  }

  // =========================================================
  // MENSAGENS RECEBIDAS
  // =========================================================

  @GetMapping("/recebidas")
  public ResponseEntity<List<OperacionalSetorResponse>> recebidas(Authentication authentication) {

    return ResponseEntity.ok(setoresService.recebidas(authentication.getName()));
  }

  // =========================================================
  // MENSAGENS ENVIADAS
  // =========================================================

  @GetMapping("/enviadas")
  public ResponseEntity<List<OperacionalSetorResponse>> enviadas(Authentication authentication) {

    return ResponseEntity.ok(setoresService.enviadas(authentication.getName()));
  }
}
