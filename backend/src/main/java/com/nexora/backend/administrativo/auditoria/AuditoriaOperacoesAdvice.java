package com.nexora.backend.administrativo.auditoria;

import java.lang.reflect.Type;
import java.util.*;
import org.springframework.core.MethodParameter;
import org.springframework.http.*;
import org.springframework.http.converter.HttpMessageConverter;
import org.springframework.http.server.*;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.servlet.mvc.method.annotation.*;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;
import com.nexora.backend.autenticacao.repository.UsuarioAuthRepository;
import tools.jackson.databind.ObjectMapper;

/** Records successful domain mutations, including conversations, without credentials or file bytes. */
@RestControllerAdvice(basePackages="com.nexora.backend")
public class AuditoriaOperacoesAdvice extends RequestBodyAdviceAdapter implements ResponseBodyAdvice<Object> {
  private static final String DADOS=AuditoriaOperacoesAdvice.class.getName()+".dados";
  private final AuditoriaRegistroService auditoria;
  private final UsuarioAuthRepository usuarios;
  private final ObjectMapper json;
  private final com.nexora.backend.notificacoes.NotificacaoEventosService notificacoes;
  public AuditoriaOperacoesAdvice(AuditoriaRegistroService auditoria,UsuarioAuthRepository usuarios,ObjectMapper json,com.nexora.backend.notificacoes.NotificacaoEventosService notificacoes){
    this.auditoria=auditoria;this.usuarios=usuarios;this.json=json;this.notificacoes=notificacoes;
  }
  @Override public boolean supports(MethodParameter p,Type t,Class<? extends HttpMessageConverter<?>> c){return true;}
  @Override public Object afterBodyRead(Object body,HttpInputMessage input,MethodParameter p,Type t,Class<? extends HttpMessageConverter<?>> c){
    if(RequestContextHolder.getRequestAttributes() instanceof ServletRequestAttributes a)
      a.getRequest().setAttribute(DADOS,limpar(json.convertValue(body,Object.class)));
    return body;
  }
  @Override public boolean supports(MethodParameter p,Class<? extends HttpMessageConverter<?>> c){return true;}
  @Override public Object beforeBodyWrite(Object body,MethodParameter p,MediaType media,Class<? extends HttpMessageConverter<?>> c,ServerHttpRequest request,ServerHttpResponse response){
    String path=request.getURI().getPath();
    if(request.getMethod().equals(HttpMethod.POST) && path.equals("/api/trabalhe-conosco/candidaturas") && response instanceof ServletServerHttpResponse publica && publica.getServletResponse().getStatus()>=200 && publica.getServletResponse().getStatus()<300){notificacoes.registrar(path,body);return body;}
    if(!Set.of(HttpMethod.POST,HttpMethod.PUT,HttpMethod.PATCH,HttpMethod.DELETE).contains(request.getMethod())
      ||path.startsWith("/api/notificacoes")||!path.startsWith("/api/")||path.startsWith("/api/verificacao")||path.startsWith("/api/login")||path.startsWith("/api/cadastro")||path.startsWith("/api/trabalhe-conosco"))return body;
    if(response instanceof ServletServerHttpResponse sr && (sr.getServletResponse().getStatus()<200||sr.getServletResponse().getStatus()>=300))return body;
    var auth=SecurityContextHolder.getContext().getAuthentication();
    if(auth==null||!auth.isAuthenticated())return body;
    var usuario=usuarios.findByEmail(auth.getName());if(usuario.isEmpty())return body;
    var dados=new LinkedHashMap<String,Object>();dados.put("rota",path);dados.put("metodo",request.getMethod().name());
    if(request instanceof ServletServerHttpRequest sr){Object enviado=sr.getServletRequest().getAttribute(DADOS);if(enviado!=null)dados.put("dados",enviado);}
    if(body!=null)dados.put("resultado",limpar(json.convertValue(body,Object.class)));
    notificacoes.registrar(path,body);
    Long registro=null;for(String parte:path.split("/")){if(parte.matches("[0-9]+"))registro=Long.valueOf(parte);}
    String acao=switch(request.getMethod().name()){case "DELETE"->"EXCLUIR";case "POST"->"REGISTRAR";default->"ATUALIZAR";};
    String entidade=path.substring(5).replaceAll("/[0-9]+","").toUpperCase(Locale.ROOT).replace('/','_');
    auditoria.registrar(usuario.get().getId(),acao,entidade,registro,null,json.writeValueAsString(dados));
    return body;
  }
  private Object limpar(Object valor){
    if(valor instanceof Map<?,?> mapa){var seguro=new LinkedHashMap<String,Object>();mapa.forEach((k,v)->{
      String nome=String.valueOf(k),chave=nome.toLowerCase(Locale.ROOT);
      if(!chave.matches(".*(senha|password|token|segredo|secret|pin|codigo|chave|conteudoarquivo|curriculoarquivo|assinatura).*"))seguro.put(nome,limpar(v));
    });return seguro;}
    if(valor instanceof Collection<?> lista)return lista.stream().map(this::limpar).toList();
    return valor;
  }
}
