package com.nexora.backend.central.service;

import com.nexora.backend.central.dto.*;
import com.nexora.backend.compartilhado.oficio.*;
import com.nexora.backend.autenticacao.seguranca.SetorAutenticadoService;
import java.io.IOException;
import java.util.*;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional(readOnly = true)
public class CentralOficiosService {
  private final OficioRepository oficios;
  private final SetorAutenticadoService auth;

  public CentralOficiosService(OficioRepository r, SetorAutenticadoService a) {
    oficios = r;
    auth = a;
  }

  public List<CentralOficioResponse> enviados() {
    return oficios.findByRemetenteOrderByDataEnvioDescIdDesc("CENTRAL").stream()
        .map(CentralOficioResponse::from)
        .toList();
  }

  public List<CentralOficioResponse> recebidos() {
    return oficios.findByDestinatarioOrderByDataEnvioDescIdDesc("CENTRAL").stream()
        .map(CentralOficioResponse::from)
        .toList();
  }

  private Oficio permitido(Long id) {
    return oficios
        .findById(id)
        .filter(o -> "CENTRAL".equals(o.getRemetente()) || "CENTRAL".equals(o.getDestinatario()))
        .orElseThrow(
            () ->
                new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Ofício não encontrado neste setor"));
  }

  @Transactional
  public CentralOficioResponse buscar(Long id) {
    var o = permitido(id);
    if ("CENTRAL".equals(o.getDestinatario())) {
      o.visualizar();
      oficios.save(o);
    }
    return CentralOficioResponse.from(o);
  }

  @Transactional
  public CentralOficioResponse criar(
      CentralOficioRequest request, MultipartFile arquivo, String email) {
    if ("CENTRAL".equals(request.destinatario()))
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Selecione outro setor");
    String nome = null, tipo = null;
    byte[] bytes = null;
    if (arquivo != null && !arquivo.isEmpty()) {
      if (arquivo.getSize() > 10L * 1024 * 1024)
        throw new ResponseStatusException(HttpStatus.CONTENT_TOO_LARGE, "Anexo acima de 10 MB");
      tipo = arquivo.getContentType();
      if (tipo == null
          || !Set.of(
                  "application/pdf",
                  "application/msword",
                  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                  "image/jpeg",
                  "image/png")
              .contains(tipo))
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tipo de anexo não permitido");
      nome = Objects.toString(arquivo.getOriginalFilename(), "anexo").replace('\\', '/');
      nome = nome.substring(nome.lastIndexOf('/') + 1).replaceAll("[\r\n\\x00]", "");
      if (nome.isBlank() || nome.length() > 255)
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Nome de arquivo inválido");
      try {
        bytes = arquivo.getBytes();
      } catch (IOException e) {
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Falha ao ler anexo");
      }
    }
    return CentralOficioResponse.from(
        oficios.save(
            new Oficio(
                auth.usuario(email).getId(),
                "CENTRAL",
                request.destinatario(),
                request.assunto().trim(),
                request.descricao().trim(),
                nome,
                tipo,
                bytes)));
  }

  public ResponseEntity<byte[]> arquivo(Long id) {
    var o = permitido(id);
    if (o.getConteudoArquivo() == null)
      throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Ofício sem anexo");
    return ResponseEntity.ok()
        .contentType(MediaType.parseMediaType(o.getTipoArquivo()))
        .header(
            HttpHeaders.CONTENT_DISPOSITION,
            ContentDisposition.attachment()
                .filename(o.getNomeArquivo(), java.nio.charset.StandardCharsets.UTF_8)
                .build()
                .toString())
        .header("X-Content-Type-Options", "nosniff")
        .body(o.getConteudoArquivo());
  }
}
