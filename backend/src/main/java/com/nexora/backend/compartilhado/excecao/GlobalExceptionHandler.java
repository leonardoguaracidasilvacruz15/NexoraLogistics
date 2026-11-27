package com.nexora.backend.compartilhado.excecao;

import java.util.*;
import org.springframework.http.*;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.server.ResponseStatusException;

@RestControllerAdvice
public class GlobalExceptionHandler {
  @ExceptionHandler(MethodArgumentNotValidException.class)
  public ResponseEntity<?> validation(MethodArgumentNotValidException e) {
    Map<String, String> errors = new LinkedHashMap<>();
    e.getBindingResult()
        .getFieldErrors()
        .forEach(f -> errors.put(f.getField(), f.getDefaultMessage()));
    return ResponseEntity.badRequest()
        .body(
            Map.of("sucesso", false, "mensagem", "Dados enviados são inválidos", "erros", errors));
  }

  @ExceptionHandler(ResponseStatusException.class)
  public ResponseEntity<?> status(ResponseStatusException e) {
    return ResponseEntity.status(e.getStatusCode())
        .body(
            Map.of(
                "sucesso",
                false,
                "mensagem",
                Objects.toString(e.getReason(), "Falha na solicitação")));
  }

  @ExceptionHandler({
    IllegalArgumentException.class,
    HttpMessageNotReadableException.class,
    MissingServletRequestParameterException.class
  })
  public ResponseEntity<?> invalid(Exception e) {
    return ResponseEntity.badRequest()
        .body(
            Map.of(
                "sucesso",
                false,
                "mensagem",
                e instanceof IllegalArgumentException
                    ? Objects.toString(e.getMessage(), "Dados inválidos")
                    : "Requisição inválida"));
  }

  @ExceptionHandler(IllegalStateException.class)
  public ResponseEntity<?> conflict(IllegalStateException e) {
    return ResponseEntity.status(409)
        .body(
            Map.of(
                "sucesso",
                false,
                "mensagem",
                Objects.toString(e.getMessage(), "Operação incompatível com o estado atual")));
  }

  @ExceptionHandler(MaxUploadSizeExceededException.class)
  public ResponseEntity<?> large(Exception e) {
    return ResponseEntity.status(413)
        .body(Map.of("sucesso", false, "mensagem", "Arquivo excede o tamanho permitido"));
  }

  @ExceptionHandler(org.springframework.dao.DataIntegrityViolationException.class)
  public ResponseEntity<?> integridade(Exception e) {
    return ResponseEntity.status(409)
        .body(
            Map.of(
                "sucesso",
                false,
                "mensagem",
                "Os dados conflitam com um registro existente ou uma restrição do banco"));
  }
}
