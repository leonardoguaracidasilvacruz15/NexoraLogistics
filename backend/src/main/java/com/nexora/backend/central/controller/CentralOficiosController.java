package com.nexora.backend.central.controller;

import com.nexora.backend.central.dto.*;
import com.nexora.backend.central.service.CentralOficiosService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/central/oficios")
public class CentralOficiosController {
  private final CentralOficiosService service;

  public CentralOficiosController(CentralOficiosService s) {
    service = s;
  }

  @GetMapping
  public List<CentralOficioResponse> enviados() {
    return service.enviados();
  }

  @GetMapping("/recebidos")
  public List<CentralOficioResponse> recebidos() {
    return service.recebidos();
  }

  @GetMapping("/{id}")
  public CentralOficioResponse buscar(@PathVariable Long id) {
    return service.buscar(id);
  }

  @GetMapping("/{id}/arquivo")
  public ResponseEntity<byte[]> arquivo(@PathVariable Long id) {
    return service.arquivo(id);
  }

  @PostMapping(consumes = "multipart/form-data")
  public CentralOficioResponse criar(
      @Valid @RequestPart("dados") CentralOficioRequest r,
      @RequestPart(value = "arquivo", required = false) MultipartFile f,
      Authentication a) {
    return service.criar(r, f, a.getName());
  }
}
