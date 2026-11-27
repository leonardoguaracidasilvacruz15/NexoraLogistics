package com.nexora.backend.operacional.controller;

import com.nexora.backend.operacional.dto.*;
import com.nexora.backend.operacional.service.OperacionalOficiosService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/operacional/oficios")
public class OperacionalOficiosController {
  private final OperacionalOficiosService service;

  public OperacionalOficiosController(OperacionalOficiosService s) {
    service = s;
  }

  @GetMapping
  public List<OperacionalOficioResponse> enviados() {
    return service.enviados();
  }

  @GetMapping("/recebidos")
  public List<OperacionalOficioResponse> recebidos() {
    return service.recebidos();
  }

  @GetMapping("/{id}")
  public OperacionalOficioResponse buscar(@PathVariable Long id) {
    return service.buscar(id);
  }

  @GetMapping("/{id}/arquivo")
  public ResponseEntity<byte[]> arquivo(@PathVariable Long id) {
    return service.arquivo(id);
  }

  @PostMapping(consumes = "multipart/form-data")
  public OperacionalOficioResponse criar(
      @Valid @RequestPart("dados") OperacionalOficioRequest r,
      @RequestPart(value = "arquivo", required = false) MultipartFile f,
      Authentication a) {
    return service.criar(r, f, a.getName());
  }
}
