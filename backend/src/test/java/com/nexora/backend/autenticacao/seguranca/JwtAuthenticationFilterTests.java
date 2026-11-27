package com.nexora.backend.autenticacao.seguranca;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import com.nexora.backend.autenticacao.model.UsuarioAuth;
import com.nexora.backend.autenticacao.service.JwtService;
import com.nexora.backend.autenticacao.service.UsuarioAuthService;
import io.jsonwebtoken.MalformedJwtException;
import jakarta.servlet.FilterChain;
import java.util.Optional;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.core.context.SecurityContextHolder;

class JwtAuthenticationFilterTests {
  private final JwtService jwt = mock(JwtService.class);
  private final UsuarioAuthService usuarios = mock(UsuarioAuthService.class);
  private final JwtAuthenticationFilter filtro = new JwtAuthenticationFilter(jwt, usuarios);

  @AfterEach
  void limparContexto() { SecurityContextHolder.clearContext(); }

  @Test
  void requisicaoSemTokenContinuaSemConsultarBanco() throws Exception {
    var request = new MockHttpServletRequest();
    var response = new MockHttpServletResponse();
    var chain = mock(FilterChain.class);
    filtro.doFilter(request, response, chain);
    verify(chain).doFilter(request, response);
    verifyNoInteractions(jwt, usuarios);
    assertNull(SecurityContextHolder.getContext().getAuthentication());
  }

  @Test
  void tokenInvalidoNaoAutenticaNemInterrompeACadeia() throws Exception {
    var request = new MockHttpServletRequest();
    request.addHeader("Authorization", "Bearer invalido");
    var response = new MockHttpServletResponse();
    var chain = mock(FilterChain.class);
    when(jwt.extrairEmail("invalido")).thenThrow(new MalformedJwtException("invalido"));
    filtro.doFilter(request, response, chain);
    verify(chain).doFilter(request, response);
    verifyNoInteractions(usuarios);
    assertNull(SecurityContextHolder.getContext().getAuthentication());
  }

  @ParameterizedTest
  @ValueSource(strings = {"ATIVO", "INATIVO", "BLOQUEADO", "SEM_PERFIL", "AUSENTE"})
  void utilizaSituacaoEPerfilAtuaisDoBanco(String situacao) throws Exception {
    var usuario = new UsuarioAuth();
    usuario.setEmail("conta@test.invalid");
    usuario.setTipoUsuario("SEM_PERFIL".equals(situacao) ? "" : "CLIENTE");
    when(jwt.extrairEmail("valido")).thenReturn(usuario.getEmail());
    when(usuarios.buscarPorEmail(usuario.getEmail())).thenReturn(
        "AUSENTE".equals(situacao) ? Optional.empty() : Optional.of(usuario));
    when(usuarios.usuarioEstaAtivo(usuario)).thenReturn(!"INATIVO".equals(situacao));
    when(usuarios.usuarioEstaBloqueado(usuario)).thenReturn("BLOQUEADO".equals(situacao));
    var request = new MockHttpServletRequest();
    request.addHeader("Authorization", "Bearer valido");
    filtro.doFilter(request, new MockHttpServletResponse(), mock(FilterChain.class));
    var authentication = SecurityContextHolder.getContext().getAuthentication();
    if ("ATIVO".equals(situacao)) {
      assertNotNull(authentication);
      assertEquals(usuario.getEmail(), authentication.getName());
      assertEquals("ROLE_CLIENTE", authentication.getAuthorities().iterator().next().getAuthority());
    } else {
      assertNull(authentication);
    }
  }
}
