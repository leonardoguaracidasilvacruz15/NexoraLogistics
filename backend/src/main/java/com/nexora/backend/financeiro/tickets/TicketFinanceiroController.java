package com.nexora.backend.financeiro.tickets;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
@RestController
public class TicketFinanceiroController {
  private final TicketFinanceiroService service;
  public TicketFinanceiroController(TicketFinanceiroService service){this.service=service;}
  @GetMapping("/api/financeiro/tickets") public List<TicketFinanceiroService.Resumo> financeiro(Authentication a){return service.listar(a.getName(),true);}
  @GetMapping("/api/cliente/tickets") public List<TicketFinanceiroService.Resumo> cliente(Authentication a){return service.listar(a.getName(),false);}
  @GetMapping("/api/financeiro/tickets/{id}") public TicketFinanceiroService.Detalhe financeiro(@PathVariable Long id,Authentication a){return service.consultar(id,a.getName(),true);}
  @GetMapping("/api/cliente/tickets/{id}") public TicketFinanceiroService.Detalhe cliente(@PathVariable Long id,Authentication a){return service.consultar(id,a.getName(),false);}
  @PostMapping("/api/financeiro/tickets") public TicketFinanceiroService.Detalhe abrirFin(@Valid @RequestBody TicketFinanceiroService.Novo r,Authentication a){return service.abrir(r,a.getName(),true);}
  @PostMapping("/api/cliente/tickets") public TicketFinanceiroService.Detalhe abrirCli(@Valid @RequestBody TicketFinanceiroService.Novo r,Authentication a){throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.FORBIDDEN,"Solicite atendimento pela Central. O encaminhamento ao Financeiro é feito pela Central.");}
  @PostMapping("/api/financeiro/tickets/{id}/mensagens") public TicketFinanceiroService.Detalhe enviarFin(@PathVariable Long id,@Valid @RequestBody TicketFinanceiroService.Enviar r,Authentication a){return service.enviar(id,r,a.getName(),true);}
  @PostMapping("/api/cliente/tickets/{id}/mensagens") public TicketFinanceiroService.Detalhe enviarCli(@PathVariable Long id,@Valid @RequestBody TicketFinanceiroService.Enviar r,Authentication a){return service.enviar(id,r,a.getName(),false);}
  @PatchMapping("/api/financeiro/tickets/{id}/status") public TicketFinanceiroService.Detalhe status(@PathVariable Long id,@Valid @RequestBody TicketFinanceiroService.Status r,Authentication a){return service.status(id,r,a.getName());}
}
