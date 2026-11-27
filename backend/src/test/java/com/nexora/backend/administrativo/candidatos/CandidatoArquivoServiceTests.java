package com.nexora.backend.administrativo.candidatos;
import static org.junit.jupiter.api.Assertions.*;
import java.nio.file.Path;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.web.server.ResponseStatusException;
class CandidatoArquivoServiceTests {
  @TempDir Path pasta;
  @Test void pdfValidoPodeSerSalvoELido() throws Exception {
    var arquivos=new CandidatoArquivoService(pasta.toString());
    byte[] dados="%PDF-1.4\nCurriculo sintético\n%%EOF".getBytes(java.nio.charset.StandardCharsets.UTF_8);
    String nome=arquivos.salvar(new MockMultipartFile("curriculo","curriculo.pdf","application/pdf",dados));
    try (var entrada = arquivos.abrir(nome).getInputStream()) { assertArrayEquals(dados, entrada.readAllBytes()); }
    arquivos.apagar(nome);assertThrows(ResponseStatusException.class,()->arquivos.abrir(nome));
  }
  @Test void pdfComConteudoFalsoERejeitado(){
    var arquivos=new CandidatoArquivoService(pasta.toString());
    assertThrows(ResponseStatusException.class,()->arquivos.salvar(new MockMultipartFile("curriculo","curriculo.pdf","application/pdf","arquivo falso".getBytes())));
  }
  @Test void executavelNaoPodeSerEnviadoComoCurriculo(){
    var arquivos=new CandidatoArquivoService(pasta.toString());
    assertThrows(ResponseStatusException.class,()->arquivos.salvar(new MockMultipartFile("curriculo","curriculo.exe","application/octet-stream",new byte[]{1,2,3})));
  }
  @Test void naoAbreArquivoForaDaPasta(){
    var arquivos=new CandidatoArquivoService(pasta.toString());
    assertThrows(ResponseStatusException.class,()->arquivos.abrir("../fora.pdf"));
  }
}
