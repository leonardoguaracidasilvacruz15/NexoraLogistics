package com.nexora.backend.financeiro.estornos;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
@RestController
public class EstornoController {
  private final EstornoService service;
  public EstornoController(EstornoService service){this.service=service;}
  @GetMapping("/api/cliente/contratacoes/{id}/estorno")
  public EstornoService.Estado cliente(@PathVariable Long id,Authentication auth){return service.consultarCliente(id,auth.getName());}
  @PostMapping("/api/cliente/contratacoes/{id}/estorno")
  public EstornoService.Detalhe solicitar(@PathVariable Long id,@Valid @RequestBody EstornoService.Solicitar request,Authentication auth){return service.solicitar(id,auth.getName(),request);}
  @GetMapping("/api/financeiro/estornos")
  public List<EstornoService.Detalhe> listar(){return service.listar();}
  @GetMapping("/api/financeiro/estornos/{id}")
  public EstornoService.Detalhe consultar(@PathVariable Long id){return service.consultar(id);}
  @PostMapping("/api/financeiro/estornos/{id}/confirmar")
  public EstornoService.Detalhe confirmar(@PathVariable Long id,Authentication auth){return service.decidir(id,auth.getName(),null,true);}
  @PostMapping("/api/financeiro/estornos/{id}/rejeitar")
  public EstornoService.Detalhe rejeitar(@PathVariable Long id,@Valid @RequestBody EstornoService.Rejeitar request,Authentication auth){return service.decidir(id,auth.getName(),request.observacao().trim(),false);}
  @GetMapping("/api/cliente/reembolsos")
  public java.util.List<EstornoService.ReembolsoCliente> historicoCliente(Authentication a){return service.historicoCliente(a.getName());}
  @GetMapping("/api/cliente/reembolsos/atendimentos")
  public List<EstornoService.AtendimentoReembolso> atendimentos(Authentication a){return service.atendimentosCliente(a.getName());}
}
