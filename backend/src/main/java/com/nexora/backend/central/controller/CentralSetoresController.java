package com.nexora.backend.central.controller;

import com.nexora.backend.central.dto.CentralSetorRequest;
import com.nexora.backend.central.dto.CentralSetorResponse;
import com.nexora.backend.central.service.CentralSetoresService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/central/comunicacoes")
public class CentralSetoresController {

  private final CentralSetoresService setoresService;

  // =========================================================
  // CONSTRUTOR
  // =========================================================

  public CentralSetoresController(CentralSetoresService setoresService) {
    this.setoresService = setoresService;
  }

  // =========================================================
  // ENVIAR MENSAGEM
  // =========================================================

  @PostMapping
  public ResponseEntity<CentralSetorResponse> enviar(
      @Valid @RequestBody CentralSetorRequest request, Authentication authentication) {

    return ResponseEntity.status(HttpStatus.CREATED)
        .body(setoresService.enviar(authentication.getName(), request));
  }

  // =========================================================
  // MENSAGENS RECEBIDAS
  // =========================================================

  @GetMapping("/recebidas")
  public ResponseEntity<List<CentralSetorResponse>> recebidas(Authentication authentication) {

    return ResponseEntity.ok(setoresService.recebidas(authentication.getName()));
  }

  // =========================================================
  // MENSAGENS ENVIADAS
  // =========================================================

  @GetMapping("/enviadas")
  public ResponseEntity<List<CentralSetorResponse>> enviadas(Authentication authentication) {

    return ResponseEntity.ok(setoresService.enviadas(authentication.getName()));
  }
}
