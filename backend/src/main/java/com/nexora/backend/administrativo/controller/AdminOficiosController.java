package com.nexora.backend.administrativo.controller;

import com.nexora.backend.administrativo.dto.*;
import com.nexora.backend.administrativo.service.AdminOficiosService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/adm/oficios")
public class AdminOficiosController {
  private final AdminOficiosService service;

  public AdminOficiosController(AdminOficiosService s) {
    service = s;
  }

  @GetMapping
  public List<AdminOficioResponse> enviados() {
    return service.enviados();
  }

  @GetMapping("/recebidos")
  public List<AdminOficioResponse> recebidos() {
    return service.recebidos();
  }

  @GetMapping("/{id}")
  public AdminOficioResponse buscar(@PathVariable Long id) {
    return service.buscar(id);
  }

  @GetMapping("/{id}/arquivo")
  public ResponseEntity<byte[]> arquivo(@PathVariable Long id) {
    return service.arquivo(id);
  }

  @PostMapping(consumes = "multipart/form-data")
  public AdminOficioResponse criar(
      @Valid @RequestPart("dados") AdminOficioRequest r,
      @RequestPart(value = "arquivo", required = false) MultipartFile f,
      Authentication a) {
    return service.criar(r, f, a.getName());
  }
}
