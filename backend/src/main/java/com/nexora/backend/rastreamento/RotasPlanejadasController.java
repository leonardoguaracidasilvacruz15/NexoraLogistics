package com.nexora.backend.rastreamento;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.Authentication;
@RestController
public class RotasPlanejadasController {
 private final RotasPlanejadasService service;
 public RotasPlanejadasController(RotasPlanejadasService service){this.service=service;}
 @GetMapping("/api/motorista/rotas-planejadas/{tipo}/{id}") public RotasPlanejadasService.Estado consultar(@PathVariable String tipo,@PathVariable Long id,Authentication a){return service.consultar(tipo,id,a.getName());}
 @PutMapping("/api/motorista/rotas-planejadas/{tipo}/{id}") public RotasPlanejadasService.Estado salvar(@PathVariable String tipo,@PathVariable Long id,@Valid @RequestBody RotasPlanejadasService.Trajeto r,Authentication a){return service.salvar(tipo,id,a.getName(),r);}
 @PostMapping("/api/motorista/reboques/{id}/localizacao") public RotasPlanejadasService.Estado gps(@PathVariable Long id,@Valid @RequestBody RotasPlanejadasService.Gps r,Authentication a){return service.atualizarGpsReboque(id,a.getName(),r);}
}
