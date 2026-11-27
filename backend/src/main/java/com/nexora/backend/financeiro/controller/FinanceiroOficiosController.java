package com.nexora.backend.financeiro.controller;

import com.nexora.backend.financeiro.dto.*;
import com.nexora.backend.financeiro.service.FinanceiroOficiosService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/financeiro/oficios")
public class FinanceiroOficiosController {
  private final FinanceiroOficiosService service;

  public FinanceiroOficiosController(FinanceiroOficiosService s) {
    service = s;
  }

  @GetMapping
  public List<FinanceiroOficioResponse> enviados() {
    return service.enviados();
  }

  @GetMapping("/recebidos")
  public List<FinanceiroOficioResponse> recebidos() {
    return service.recebidos();
  }

  @GetMapping("/{id}")
  public FinanceiroOficioResponse buscar(@PathVariable Long id) {
    return service.buscar(id);
  }

  @GetMapping("/{id}/arquivo")
  public ResponseEntity<byte[]> arquivo(@PathVariable Long id) {
    return service.arquivo(id);
  }

  @PostMapping(consumes = "multipart/form-data")
  public FinanceiroOficioResponse criar(
      @Valid @RequestPart("dados") FinanceiroOficioRequest r,
      @RequestPart(value = "arquivo", required = false) MultipartFile f,
      Authentication a) {
    return service.criar(r, f, a.getName());
  }
}
