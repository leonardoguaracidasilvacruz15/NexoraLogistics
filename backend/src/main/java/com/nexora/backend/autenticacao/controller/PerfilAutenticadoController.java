package com.nexora.backend.autenticacao.controller;

import com.nexora.backend.autenticacao.seguranca.SetorAutenticadoService;
import java.util.*;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
public class PerfilAutenticadoController {
  private final SetorAutenticadoService auth;

  public PerfilAutenticadoController(SetorAutenticadoService a) {
    auth = a;
  }

  @GetMapping("/api/perfil")
  public Map<String, Object> perfil(Authentication a) {
    var u = auth.usuario(a.getName());
    Map<String, Object> p = new LinkedHashMap<>();
    p.put("id", u.getId());
    p.put("nome", u.getNome());
    p.put("email", u.getEmail());
    p.put("tipoUsuario", u.getTipoUsuario());
    if ("SETOR".equals(u.getTipoUsuario())) p.put("setor", auth.setor(a.getName()));
    return p;
  }
}
