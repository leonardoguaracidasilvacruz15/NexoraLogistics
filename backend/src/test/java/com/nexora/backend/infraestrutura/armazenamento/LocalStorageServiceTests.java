package com.nexora.backend.infraestrutura.armazenamento;

import static org.junit.jupiter.api.Assertions.*;

import java.nio.file.Files;
import java.nio.file.Path;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.mock.web.MockMultipartFile;

class LocalStorageServiceTests {
  @TempDir Path temporario;

  @Test
  void salvaERemoveSomenteDentroDoDiretorioDeUploads() throws Exception {
    Path base = temporario.resolve("uploads");
    var storage = new LocalStorageService(base);
    var arquivo = new MockMultipartFile("arquivo", "documento.jpeg", "image/jpeg", new byte[]{1, 2});
    String chave = storage.salvar(arquivo, 7L, "cnh-frente");
    assertTrue(chave.startsWith("motoristas/7/cnh-frente/"));
    assertTrue(chave.endsWith(".jpg"));
    assertArrayEquals(new byte[]{1, 2}, Files.readAllBytes(base.resolve(chave)));
    assertEquals("/api/arquivos/" + chave, storage.gerarUrlTemporaria(chave));
    storage.remover(chave);
    assertFalse(Files.exists(base.resolve(chave)));
  }

  @ParameterizedTest
  @ValueSource(strings = {"../fora.txt", "..\\fora.txt", "/fora.txt", "C:\\fora.txt", "."})
  void bloqueiaCaminhosForaDaPastaDeUploads(String chave) throws Exception {
    Path fora = temporario.resolve("fora.txt");
    Files.writeString(fora, "preservar");
    var storage = new LocalStorageService(temporario.resolve("uploads"));
    assertThrows(IllegalArgumentException.class, () -> storage.remover(chave));
    assertThrows(IllegalArgumentException.class, () -> storage.gerarUrlTemporaria(chave));
    assertEquals("preservar", Files.readString(fora));
  }

  @Test
  void rejeitaDocumentoComCaminhoOuExtensaoIncompativel() {
    var storage = new LocalStorageService(temporario.resolve("uploads"));
    var pdf = new MockMultipartFile("arquivo", "arquivo.pdf", "application/pdf", new byte[]{1});
    var executavel = new MockMultipartFile("arquivo", "arquivo.exe", "application/pdf", new byte[]{1});
    assertThrows(IllegalArgumentException.class, () -> storage.salvar(pdf, 7L, "../../fora"));
    assertThrows(IllegalArgumentException.class, () -> storage.salvar(executavel, 7L, "curriculo"));
    assertThrows(IllegalArgumentException.class, () -> storage.salvar(pdf, null, "curriculo"));
  }
}
