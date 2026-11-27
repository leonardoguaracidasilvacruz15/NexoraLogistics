package com.nexora.backend.notificacoes;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
@RestController @RequestMapping("/api/notificacoes")
public class NotificacoesController {
  private final NotificacoesService service;
  public NotificacoesController(NotificacoesService service){this.service=service;}
  @GetMapping public NotificacoesService.Caixa listar(Authentication a){return service.listar(a.getName());}
  @PatchMapping("/{id}/lida") @org.springframework.web.bind.annotation.ResponseStatus(org.springframework.http.HttpStatus.NO_CONTENT) public void ler(@PathVariable Long id,Authentication a){service.ler(id,a.getName());}
  @PostMapping("/marcar-todas") @org.springframework.web.bind.annotation.ResponseStatus(org.springframework.http.HttpStatus.NO_CONTENT) public void todas(Authentication a){service.lerTodas(a.getName());}
}
