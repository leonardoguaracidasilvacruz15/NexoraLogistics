package com.nexora.backend.infraestrutura.armazenamento;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class LocalStorageService implements StorageService {
  private static final long TAMANHO_MAXIMO = 5L * 1024 * 1024;
  private static final Map<String, String> EXTENSOES = Map.of(
      "image/jpeg", ".jpg", "image/png", ".png", "application/pdf", ".pdf");
  private final Path pastaBase;

  public LocalStorageService() {
    this(Path.of("uploads"));
  }

  LocalStorageService(Path pastaBase) {
    this.pastaBase = pastaBase.toAbsolutePath().normalize();
    try {
      Files.createDirectories(this.pastaBase);
    } catch (IOException e) {
      throw new IllegalStateException("Nao foi possivel criar a pasta de uploads", e);
    }
  }

  @Override
  public String salvar(MultipartFile arquivo, Long usuarioId, String tipoDocumento) {
    validarArquivo(arquivo);
    if (usuarioId == null || usuarioId <= 0 || tipoDocumento == null
        || !tipoDocumento.matches("[a-zA-Z0-9_-]+")) {
      throw new IllegalArgumentException("Usuario ou tipo de documento invalido");
    }
    String chave = "motoristas/" + usuarioId + "/" + tipoDocumento + "/"
        + UUID.randomUUID() + EXTENSOES.get(arquivo.getContentType());
    Path destino = resolver(chave);
    try {
      Files.createDirectories(destino.getParent());
      try (var entrada = arquivo.getInputStream()) {
        Files.copy(entrada, destino);
      }
      return chave;
    } catch (IOException e) {
      throw new IllegalStateException("Erro ao salvar arquivo", e);
    }
  }

  @Override
  public void remover(String chaveArquivo) {
    if (chaveArquivo == null || chaveArquivo.isBlank()) return;
    Path arquivo = resolver(chaveArquivo);
    try {
      Files.deleteIfExists(arquivo);
    } catch (IOException e) {
      throw new IllegalStateException("Erro ao remover arquivo", e);
    }
  }

  @Override
  public String gerarUrlTemporaria(String chaveArquivo) {
    resolver(chaveArquivo);
    return "/api/arquivos/" + chaveArquivo.replace('\\', '/');
  }

  private Path resolver(String chave) {
    if (chave == null || chave.isBlank() || chave.indexOf(':') >= 0
        || chave.startsWith("/") || chave.startsWith("\\")) {
      throw new IllegalArgumentException("Caminho de arquivo invalido");
    }
    Path destino = pastaBase.resolve(chave.replace('\\', '/')).normalize();
    if (!destino.startsWith(pastaBase) || destino.equals(pastaBase)) {
      throw new IllegalArgumentException("Caminho de arquivo invalido");
    }
    return destino;
  }

  private void validarArquivo(MultipartFile arquivo) {
    if (arquivo == null || arquivo.isEmpty()) {
      throw new IllegalArgumentException("Arquivo nao informado");
    }
    if (arquivo.getSize() > TAMANHO_MAXIMO) {
      throw new IllegalArgumentException("Arquivo deve possuir no maximo 5MB");
    }
    String tipo = arquivo.getContentType();
    if (tipo == null || !EXTENSOES.containsKey(tipo)) {
      throw new IllegalArgumentException("Tipo de arquivo nao permitido");
    }
    // Evita preservar extensoes executaveis fornecidas pelo nome original.
    String nome = arquivo.getOriginalFilename();
    if (nome != null && nome.contains(".")) {
      String extensao = nome.substring(nome.lastIndexOf('.')).toLowerCase(Locale.ROOT);
      String esperada = EXTENSOES.get(tipo);
      if (!extensao.equals(esperada) && !("image/jpeg".equals(tipo) && ".jpeg".equals(extensao))) {
        throw new IllegalArgumentException("Extensao incompativel com o tipo de arquivo");
      }
    }
  }
}
