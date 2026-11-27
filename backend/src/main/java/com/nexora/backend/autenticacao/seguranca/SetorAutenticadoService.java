package com.nexora.backend.autenticacao.seguranca;

import com.nexora.backend.setores.SetorRepository;
import com.nexora.backend.autenticacao.model.UsuarioAuth;
import com.nexora.backend.autenticacao.repository.UsuarioAuthRepository;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class SetorAutenticadoService {
  private final UsuarioAuthRepository usuarios;
  private final SetorRepository setores;

  public SetorAutenticadoService(UsuarioAuthRepository usuarios, SetorRepository setores) {
    this.usuarios = usuarios;
    this.setores = setores;
  }

  public UsuarioAuth usuario(String email) {
    return usuarios
        .findByEmail(email)
        .orElseThrow(
            () -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Usuário não encontrado"));
  }

  public String setor(String email) {
    var vinculos = setores.findAllByUsuarioId(usuario(email).getId());
    if (vinculos.size() != 1 || vinculos.get(0).getNomeSetor() == null)
      throw new ResponseStatusException(
          HttpStatus.FORBIDDEN, "Vínculo de setor ausente ou ambíguo");
    String nome = vinculos.get(0).getNomeSetor().trim().toUpperCase(Locale.ROOT);
    if (!Set.of("FINANCEIRO", "CENTRAL", "OPERACIONAL").contains(nome))
      throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Setor não autorizado");
    return nome;
  }

  public boolean administrador(Authentication a) {
    return a != null
        && a.isAuthenticated()
        && a.getAuthorities().stream().anyMatch(r -> r.getAuthority().equals("ROLE_ADM"));
  }

  public boolean pertence(Authentication a, String nome) {
    if (a == null || !a.isAuthenticated()) return false;
    if (administrador(a)) return true;
    if (a.getAuthorities().stream().noneMatch(r -> r.getAuthority().equals("ROLE_SETOR")))
      return false;
    try {
      return nome.equals(setor(a.getName()));
    } catch (ResponseStatusException e) {
      return false;
    }
  }
}
