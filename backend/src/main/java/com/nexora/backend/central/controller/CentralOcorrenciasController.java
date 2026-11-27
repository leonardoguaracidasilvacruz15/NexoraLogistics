package com.nexora.backend.central.controller;

import com.nexora.backend.central.dto.*;
import com.nexora.backend.central.service.CentralOcorrenciasService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/central/ocorrencias")
public class CentralOcorrenciasController {
  private final CentralOcorrenciasService service;

  public CentralOcorrenciasController(CentralOcorrenciasService s) {
    service = s;
  }

  @GetMapping
  public List<CentralOcorrenciaResponse> listar() {
    return service.listar();
  }

  @GetMapping("/{id}")
  public CentralOcorrenciaResponse buscar(@PathVariable Long id) {
    return service.buscar(id);
  }

  @PostMapping("/{id}/responder")
  public CentralOcorrenciaResponse responder(
      @PathVariable Long id,
      @Valid @RequestBody CentralOcorrenciaRequest.Resposta r,
      Authentication a) {
    return service.responder(id, r, a.getName());
  }

  @PatchMapping("/{id}/status")
  public CentralOcorrenciaResponse status(
      @PathVariable Long id,
      @Valid @RequestBody CentralOcorrenciaRequest.Status r,
      Authentication a) {
    return service.status(id, r, a.getName());
  }

  @PostMapping("/{id}/encaminhar-reboque")
  public CentralOcorrenciaResponse reboque(@PathVariable Long id, Authentication a) {
    return service.encaminhar(id, true, a.getName());
  }

  @PostMapping("/{id}/encaminhar-operacional")
  public CentralOcorrenciaResponse operacional(@PathVariable Long id, Authentication a) {
    return service.encaminhar(id, false, a.getName());
  }
}
