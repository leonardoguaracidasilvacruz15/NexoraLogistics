package com.nexora.backend.central.controller;

import com.nexora.backend.central.dto.*;
import com.nexora.backend.central.service.CentralClienteService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/central/clientes/atendimentos")
public class CentralClienteController {
  private final CentralClienteService service;

  public CentralClienteController(CentralClienteService service) {
    this.service = service;
  }

  @GetMapping
  public List<CentralClienteAtendimentoResponse> listar() {
    return service.listar();
  }

  @GetMapping("/{id}")
  public CentralClienteAtendimentoResponse buscar(@PathVariable Long id) {
    return service.buscar(id);
  }

  @PostMapping("/{id}/respostas")
  public CentralClienteAtendimentoResponse responder(
      @PathVariable Long id,
      @Valid @RequestBody CentralClienteRespostaRequest request,
      Authentication auth) {
    return service.responder(id, request, auth.getName());
  }

  @PostMapping("/{id}/financeiro")
  public CentralClienteAtendimentoResponse encaminhar(@PathVariable Long id,Authentication auth){return service.encaminharFinanceiro(id,auth.getName());}
}
