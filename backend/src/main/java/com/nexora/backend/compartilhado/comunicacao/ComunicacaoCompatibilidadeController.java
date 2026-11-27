package com.nexora.backend.compartilhado.comunicacao;

import com.nexora.backend.central.dto.CentralSetorRequest;
import com.nexora.backend.central.service.CentralSetoresService;
import com.nexora.backend.financeiro.dto.FinanceiroSetorRequest;
import com.nexora.backend.financeiro.service.FinanceiroSetoresService;
import com.nexora.backend.operacional.dto.OperacionalSetorRequest;
import com.nexora.backend.operacional.service.OperacionalSetoresService;
import com.nexora.backend.autenticacao.seguranca.SetorAutenticadoService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/setor/comunicacoes")
public class ComunicacaoCompatibilidadeController {
  private final SetorAutenticadoService auth;
  private final CentralSetoresService central;
  private final FinanceiroSetoresService financeiro;
  private final OperacionalSetoresService operacional;

  public ComunicacaoCompatibilidadeController(
      SetorAutenticadoService a,
      CentralSetoresService c,
      FinanceiroSetoresService f,
      OperacionalSetoresService o) {
    auth = a;
    central = c;
    financeiro = f;
    operacional = o;
  }

  public record Request(
      @NotBlank String setorDestino,
      @NotBlank @Size(max = 120) String assunto,
      @NotBlank @Size(max = 2000) String mensagem) {}

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  public Object enviar(@Valid @RequestBody Request r, Authentication a) {
    return switch (auth.setor(a.getName())) {
      case "CENTRAL" ->
          central.enviar(
              a.getName(), new CentralSetorRequest(r.setorDestino(), r.assunto(), r.mensagem()));
      case "FINANCEIRO" ->
          financeiro.enviar(
              a.getName(), new FinanceiroSetorRequest(r.setorDestino(), r.assunto(), r.mensagem()));
      default ->
          operacional.enviar(
              a.getName(),
              new OperacionalSetorRequest(r.setorDestino(), r.assunto(), r.mensagem()));
    };
  }

  @GetMapping("/recebidas")
  public Object recebidas(Authentication a) {
    return switch (auth.setor(a.getName())) {
      case "CENTRAL" -> central.recebidas(a.getName());
      case "FINANCEIRO" -> financeiro.recebidas(a.getName());
      default -> operacional.recebidas(a.getName());
    };
  }

  @GetMapping("/enviadas")
  public Object enviadas(Authentication a) {
    return switch (auth.setor(a.getName())) {
      case "CENTRAL" -> central.enviadas(a.getName());
      case "FINANCEIRO" -> financeiro.enviadas(a.getName());
      default -> operacional.enviadas(a.getName());
    };
  }
}
