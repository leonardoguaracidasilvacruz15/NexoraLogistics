package com.nexora.backend.config;

import com.nexora.backend.autenticacao.seguranca.JwtAuthenticationFilter;
import com.nexora.backend.autenticacao.seguranca.SetorAutenticadoService;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.security.authorization.AuthorizationDecision;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.*;

@Configuration
public class SecurityConfig {
  @Value("${nexora.cors.allowed-origins:http://localhost:3000}")
  private List<String> allowedOrigins;

  @Bean
  public PasswordEncoder passwordEncoder() {
    return new BCryptPasswordEncoder();
  }

  @Bean
  public CorsConfigurationSource corsConfigurationSource() {
    var c = new CorsConfiguration();
    c.setAllowedOrigins(allowedOrigins);
    c.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
    c.setAllowedHeaders(List.of("Authorization", "Content-Type"));
    c.setExposedHeaders(List.of("Content-Disposition"));
    var s = new UrlBasedCorsConfigurationSource();
    s.registerCorsConfiguration("/**", c);
    return s;
  }

  @Bean
  public SecurityFilterChain securityFilterChain(
      HttpSecurity http, JwtAuthenticationFilter jwt, SetorAutenticadoService setores)
      throws Exception {
    http.cors(Customizer.withDefaults())
        .csrf(c -> c.disable())
        .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .authorizeHttpRequests(
            a ->
                a.dispatcherTypeMatchers(jakarta.servlet.DispatcherType.ERROR)
                    .permitAll()
                    .requestMatchers(
                        "/api/login",
                        "/api/cadastro/cliente",
                        "/api/cadastro/motorista",
                        "/api/verificacao/**",
                        "/api/trabalhe-conosco/candidaturas")
                    .permitAll()
                    .requestMatchers("/api/cliente/**")
                    .hasRole("CLIENTE")
                    .requestMatchers("/api/motorista/**")
                    .hasRole("MOTORISTA")
                    .requestMatchers("/api/financeiro/**")
                    .access(
                        (auth, c) ->
                            new AuthorizationDecision(setores.pertence(auth.get(), "FINANCEIRO")))
                    .requestMatchers("/api/central/**")
                    .access(
                        (auth, c) ->
                            new AuthorizationDecision(setores.pertence(auth.get(), "CENTRAL")))
                    .requestMatchers("/api/operacional/**")
                    .access(
                        (auth, c) ->
                            new AuthorizationDecision(setores.pertence(auth.get(), "OPERACIONAL")))
                    .requestMatchers("/api/rastreamento/motorista/**")
                    .hasRole("MOTORISTA")
                    .requestMatchers("/api/rastreamento/cliente/**")
                    .hasRole("CLIENTE")
                    .requestMatchers("/api/rastreamento/interno/**")
                    .access(
                        (auth, c) ->
                            new AuthorizationDecision(
                                setores.pertence(auth.get(), "CENTRAL")
                                    || setores.pertence(auth.get(), "OPERACIONAL")))
                    .requestMatchers("/api/setor/**")
                    .hasRole("SETOR")
                    .requestMatchers("/api/adm/**")
                    .hasRole("ADM")
                    .anyRequest()
                    .authenticated())
        .exceptionHandling(
            e ->
                e.authenticationEntryPoint(
                        (req, res, ex) -> {
                          res.setStatus(401);
                          res.setContentType("application/json;charset=UTF-8");
                          res.getWriter()
                              .write(
                                  "{\"sucesso\":false,\"mensagem\":\"Autenticação necessária\"}");
                        })
                    .accessDeniedHandler(
                        (req, res, ex) -> {
                          res.setStatus(403);
                          res.setContentType("application/json;charset=UTF-8");
                          res.getWriter()
                              .write("{\"sucesso\":false,\"mensagem\":\"Acesso não autorizado\"}");
                        }))
        .addFilterBefore(jwt, UsernamePasswordAuthenticationFilter.class);
    return http.build();
  }
}
