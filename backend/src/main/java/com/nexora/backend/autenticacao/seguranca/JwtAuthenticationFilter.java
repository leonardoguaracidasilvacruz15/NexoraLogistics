package com.nexora.backend.autenticacao.seguranca;

import com.nexora.backend.autenticacao.service.JwtService;
import com.nexora.backend.autenticacao.service.UsuarioAuthService;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {
  private static final Logger log = LoggerFactory.getLogger(JwtAuthenticationFilter.class);
  private final JwtService jwtService;
  private final UsuarioAuthService usuarios;

  public JwtAuthenticationFilter(JwtService jwtService, UsuarioAuthService usuarios) {
    this.jwtService = jwtService;
    this.usuarios = usuarios;
  }

  @Override
  protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
      FilterChain chain) throws ServletException, IOException {
    String authorization = request.getHeader("Authorization");
    if (authorization != null && authorization.startsWith("Bearer ")) {
      try {
        autenticar(authorization.substring(7));
      } catch (JwtException | IllegalArgumentException e) {
        SecurityContextHolder.clearContext();
        // Nao registrar token, e-mail ou mensagem da biblioteca que possa conter claims.
        log.debug("JWT rejeitado: {}", e.getClass().getSimpleName());
      }
    }
    chain.doFilter(request, response);
  }

  private void autenticar(String token) {
    var encontrado = usuarios.buscarPorEmail(jwtService.extrairEmail(token));
    if (encontrado.isEmpty()) {
      SecurityContextHolder.clearContext();
      return;
    }
    var usuario = encontrado.get();
    String perfil = usuario.getTipoUsuario();
    if (!usuarios.usuarioEstaAtivo(usuario) || usuarios.usuarioEstaBloqueado(usuario)
        || perfil == null || perfil.isBlank()) {
      SecurityContextHolder.clearContext();
      return;
    }
    var autenticacao = new UsernamePasswordAuthenticationToken(usuario.getEmail(), null,
        List.of(new SimpleGrantedAuthority("ROLE_" + perfil)));
    SecurityContextHolder.getContext().setAuthentication(autenticacao);
  }
}
