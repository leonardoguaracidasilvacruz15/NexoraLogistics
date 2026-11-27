package com.nexora.backend.rastreamento;
import com.nexora.backend.autenticacao.service.UsuarioAuthService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
@RestController
@RequestMapping("/api")
public class AcompanhamentoViagemController {
  private final PontosAutomaticosService automaticos;
  private final AcompanhamentoViagemService service;
  private final UsuarioAuthService usuarios;
  public AcompanhamentoViagemController(AcompanhamentoViagemService s,UsuarioAuthService u,PontosAutomaticosService automaticos){service=s;usuarios=u;this.automaticos=automaticos;}
  private Long uid(Authentication a){return usuarios.buscarPorEmail(a.getName()).orElseThrow().getId();}
  @GetMapping("/motorista/viagens/{id}/acompanhamento")
  public AcompanhamentoViagemService.Detalhe motorista(@PathVariable Long id,Authentication a){return service.motorista(id,uid(a));}
  @PostMapping("/motorista/viagens/{id}/pontos-automaticos")
  public AcompanhamentoViagemService.Detalhe automaticos(@PathVariable Long id,Authentication a){return automaticos.preparar(id,uid(a));}
  @PutMapping("/motorista/viagens/{id}/pontos")
  public AcompanhamentoViagemService.Detalhe pontos(@PathVariable Long id,@Valid @RequestBody AcompanhamentoViagemService.Pontos p,Authentication a){return service.pontos(id,uid(a),p);}
  @PutMapping("/motorista/viagens/{id}/destino")
  public AcompanhamentoViagemService.Detalhe destino(@PathVariable Long id,@Valid @RequestBody AcompanhamentoViagemService.Destino p,Authentication a){return service.definirDestino(id,uid(a),p);}
  @PostMapping("/motorista/viagens/{id}/marcos/{marco}")
  public AcompanhamentoViagemService.Detalhe registrar(@PathVariable Long id,@PathVariable AcompanhamentoViagemService.Marco marco,Authentication a){return service.registrar(id,uid(a),marco);}
  @GetMapping("/operacional/monitoramento/{id}/acompanhamento")
  public AcompanhamentoViagemService.Detalhe interno(@PathVariable Long id){return service.interno(id);}
  @GetMapping("/cliente/viagem-atual")
  public AcompanhamentoViagemService.Cliente cliente(Authentication a){return service.clienteAtual(uid(a));}
}
