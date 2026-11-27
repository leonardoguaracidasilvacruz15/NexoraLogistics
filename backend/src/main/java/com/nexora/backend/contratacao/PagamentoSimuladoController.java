package com.nexora.backend.contratacao;

import com.nexora.backend.cliente.cadastro.ClienteRepository;
import com.nexora.backend.financeiro.dto.FinanceiroResponse;
import com.nexora.backend.financeiro.service.FinanceiroService;
import com.nexora.backend.autenticacao.service.UsuarioAuthService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

@RestController
@RequestMapping("/api/cliente/contratacoes")
public class PagamentoSimuladoController {
  private final ContratacaoRepository contratacoes;
  private final ClienteRepository clientes;
  private final UsuarioAuthService usuarios;
  private final FinanceiroService financeiro;

  public PagamentoSimuladoController(ContratacaoRepository contratacoes, ClienteRepository clientes,
      UsuarioAuthService usuarios, FinanceiroService financeiro) {
    this.contratacoes = contratacoes;
    this.clientes = clientes;
    this.usuarios = usuarios;
    this.financeiro = financeiro;
  }

  private Long clienteId(Authentication auth) {
    var usuario = usuarios.buscarPorEmail(auth.getName())
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Cliente não encontrado."));
    return clientes.findByUsuarioId(usuario.getId())
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Cliente não encontrado.")).getId();
  }

  @GetMapping("/{id}/pagamento-simulado")
  public ContratacaoResponse consultar(@PathVariable Long id, Authentication auth) {
    Long clienteId = clienteId(auth);
    var c = contratacoes.findById(id)
        .filter(item -> java.util.Objects.equals(item.getClienteId(), clienteId))
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Contratação não encontrada."));
    return new ContratacaoResponse(c);
  }

  @PostMapping("/{id}/pagamento-simulado")
  public FinanceiroResponse confirmar(@PathVariable Long id, Authentication auth) {
    return financeiro.confirmarPagamentoSimulado(id, clienteId(auth));
  }
}
