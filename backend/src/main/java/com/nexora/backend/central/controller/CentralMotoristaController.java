package com.nexora.backend.central.controller;

import com.nexora.backend.central.dto.*;
import com.nexora.backend.central.service.CentralMotoristaService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/central/motoristas/atendimentos")
public class CentralMotoristaController {
  private final CentralMotoristaService service;

  public CentralMotoristaController(CentralMotoristaService service) {
    this.service = service;
  }

  @GetMapping
  public List<CentralMotoristaAtendimentoResponse> listar() {
    return service.listar();
  }

  @GetMapping("/{id}")
  public CentralMotoristaAtendimentoResponse buscar(@PathVariable Long id) {
    return service.buscar(id);
  }

  @PostMapping("/{id}/respostas")
  public CentralMotoristaAtendimentoResponse responder(
      @PathVariable Long id,
      @Valid @RequestBody CentralMotoristaRespostaRequest request,
      Authentication auth) {
    return service.responder(id, request, auth.getName());
  }
}
