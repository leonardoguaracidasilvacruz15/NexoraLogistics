package com.nexora.backend.reboque;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.Authentication;
@RestController
public class ChamadoReboqueController {
 private final ChamadoReboqueService service;
 public ChamadoReboqueController(ChamadoReboqueService service){this.service=service;}
 @GetMapping("/api/operacional/solicitacoes-reboque") public java.util.List<ChamadoReboqueService.ResumoOperacional> solicitacoes(){return service.solicitacoesOperacional();}
 @GetMapping("/api/operacional/chamados-reboque") public java.util.List<ChamadoReboqueService.Detalhe> chamados(){return service.listarOperacional();}
 @GetMapping("/api/operacional/reboques/monitoramento") public java.util.List<ChamadoReboqueService.Monitoramento> monitoramento(){return service.monitoramento();}
 @GetMapping("/api/motorista/reboques") public ChamadoReboqueService.Caixa motorista(Authentication a){return service.caixa(a.getName());}
 @PostMapping("/api/motorista/reboques/{id}/aceitar") public ChamadoReboqueService.Detalhe aceitar(@PathVariable Long id,Authentication a){return service.aceitar(id,a.getName());}
 @PostMapping("/api/motorista/reboques/{id}/iniciar") public ChamadoReboqueService.Detalhe iniciar(@PathVariable Long id,Authentication a){return service.andamento(id,a.getName(),false);}
 @PostMapping("/api/motorista/reboques/{id}/concluir") public ChamadoReboqueService.Detalhe concluir(@PathVariable Long id,Authentication a){return service.andamento(id,a.getName(),true);}
 @GetMapping("/api/operacional/ocorrencias/{id}/reboque-servico") public ChamadoReboqueService.Estado operacional(@PathVariable Long id){return service.consultarOperacional(id);}
 @PostMapping("/api/operacional/ocorrencias/{id}/reboque-servico") public ChamadoReboqueService.Detalhe publicar(@PathVariable Long id,Authentication a){return service.publicar(id,a.getName());}
 @GetMapping("/api/motorista/atendimentos/{id}/reboque-servico") public ChamadoReboqueService.Estado solicitante(@PathVariable Long id,Authentication a){return service.consultarSolicitante(id,a.getName());}
 @GetMapping("/api/central/ocorrencias/{id}/reboque-servico") public ChamadoReboqueService.Estado central(@PathVariable Long id){return service.consultarCentral(id);}
 public record Habilitacao(@jakarta.validation.constraints.NotNull Boolean habilitado){}
 @PatchMapping("/api/operacional/motoristas/{id}/habilitacao-reboque") public java.util.Map<String,Object> habilitar(@PathVariable Long id,@jakarta.validation.Valid @RequestBody Habilitacao r){return service.habilitar(id,r.habilitado());}
}
