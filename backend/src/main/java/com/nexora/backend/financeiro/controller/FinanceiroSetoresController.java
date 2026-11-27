package com.nexora.backend.financeiro.controller;

import com.nexora.backend.financeiro.dto.FinanceiroSetorRequest;
import com.nexora.backend.financeiro.dto.FinanceiroSetorResponse;
import com.nexora.backend.financeiro.service.FinanceiroSetoresService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/financeiro/comunicacoes")
public class FinanceiroSetoresController {

  private final FinanceiroSetoresService setoresService;

  // =========================================================
  // CONSTRUTOR
  // =========================================================

  public FinanceiroSetoresController(FinanceiroSetoresService setoresService) {
    this.setoresService = setoresService;
  }

  // =========================================================
  // ENVIAR MENSAGEM
  // =========================================================

  @PostMapping
  public ResponseEntity<FinanceiroSetorResponse> enviar(
      @Valid @RequestBody FinanceiroSetorRequest request, Authentication authentication) {

    return ResponseEntity.status(HttpStatus.CREATED)
        .body(setoresService.enviar(authentication.getName(), request));
  }

  // =========================================================
  // MENSAGENS RECEBIDAS
  // =========================================================

  @GetMapping("/recebidas")
  public ResponseEntity<List<FinanceiroSetorResponse>> recebidas(Authentication authentication) {

    return ResponseEntity.ok(setoresService.recebidas(authentication.getName()));
  }

  // =========================================================
  // MENSAGENS ENVIADAS
  // =========================================================

  @GetMapping("/enviadas")
  public ResponseEntity<List<FinanceiroSetorResponse>> enviadas(Authentication authentication) {

    return ResponseEntity.ok(setoresService.enviadas(authentication.getName()));
  }
}
