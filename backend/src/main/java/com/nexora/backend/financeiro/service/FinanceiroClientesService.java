package com.nexora.backend.financeiro.service;

import com.nexora.backend.cliente.cadastro.Cliente;
import com.nexora.backend.cliente.cadastro.ClienteRepository;
import com.nexora.backend.financeiro.dto.FinanceiroClienteResponse;
import com.nexora.backend.autenticacao.model.UsuarioAuth;
import com.nexora.backend.autenticacao.repository.UsuarioAuthRepository;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class FinanceiroClientesService {

  private final ClienteRepository clienteRepository;
  private final UsuarioAuthRepository usuarioAuthRepository;

  // =========================================================
  // CONSTRUTOR
  // =========================================================

  public FinanceiroClientesService(
      ClienteRepository clienteRepository, UsuarioAuthRepository usuarioAuthRepository) {
    this.clienteRepository = clienteRepository;
    this.usuarioAuthRepository = usuarioAuthRepository;
  }

  // =========================================================
  // LISTAR CLIENTES REAIS
  // =========================================================

  @Transactional(readOnly = true)
  public List<FinanceiroClienteResponse> listarClientes() {

    // BUSCAR CADASTROS DOS CLIENTES

    List<Cliente> clientes = clienteRepository.findAll(Sort.by(Sort.Direction.DESC, "criadoEm"));

    // COLETAR IDs DOS USUÁRIOS

    List<Long> usuarioIds =
        clientes.stream().map(cliente -> cliente.getUsuarioId()).filter(Objects::nonNull).distinct().toList();

    // BUSCAR DADOS DE AUTENTICAÇÃO

    Map<Long, UsuarioAuth> usuarios =
        usuarioAuthRepository.findAllById(usuarioIds).stream()
            .collect(Collectors.toMap(usuario -> usuario.getId(), Function.identity()));

    // UNIR DADOS E RETORNAR RESPONSE

    return clientes.stream()
        .filter(
            cliente -> {
              UsuarioAuth usuario = usuarios.get(cliente.getUsuarioId());

              return usuario != null && "CLIENTE".equalsIgnoreCase(usuario.getTipoUsuario());
            })
        .map(
            cliente -> {
              UsuarioAuth usuario = usuarios.get(cliente.getUsuarioId());

              return new FinanceiroClienteResponse(
                  cliente.getId(),
                  cliente.getUsuarioId(),
                  usuario.getNome(),
                  usuario.getEmail(),
                  cliente.getCpf(),
                  cliente.getTelefone(),
                  cliente.getCidade(),
                  cliente.getUf(),
                  usuario.getAtivo(),
                  usuario.getBloqueado());
            })
        .toList();
  }
}
