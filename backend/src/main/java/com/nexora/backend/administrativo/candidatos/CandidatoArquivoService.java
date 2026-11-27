
package com.nexora.backend.administrativo.candidatos;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardOpenOption;
import java.util.Locale;
import java.util.UUID;

@Service
public class CandidatoArquivoService {

    private static final long MAX_BYTES = 5L * 1024 * 1024;

    private final Path diretorio;

    public CandidatoArquivoService(
            @Value("${nexora.upload.candidatos-dir:uploads/candidatos}")
            String pasta
    ) {
        try {
            diretorio = Paths.get(pasta)
                    .toAbsolutePath()
                    .normalize();

            Files.createDirectories(diretorio);

        } catch (Exception e) {
            throw new IllegalStateException(
                    "Não foi possível preparar a pasta de currículos.", e
            );
        }
    }

    // =========================================================
    // SALVAR PDF
    // =========================================================

    public String salvar(MultipartFile arquivo) {

        if (arquivo == null || arquivo.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "O currículo PDF é obrigatório."
            );
        }

        if (arquivo.getSize() > MAX_BYTES) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "O PDF deve ter no máximo 5 MB."
            );
        }

        String nomeOriginal = arquivo.getOriginalFilename();

        if (nomeOriginal == null ||
                !nomeOriginal.toLowerCase(Locale.ROOT).endsWith(".pdf")) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Somente arquivos PDF são permitidos."
            );
        }

        try {
            byte[] dados = arquivo.getBytes();

            // Verificação básica da assinatura de um PDF.
            if (dados.length < 5 ||
                    dados[0] != '%' ||
                    dados[1] != 'P' ||
                    dados[2] != 'D' ||
                    dados[3] != 'F' ||
                    dados[4] != '-') {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "O arquivo não possui assinatura PDF válida."
                );
            }

            String nome = UUID.randomUUID() + ".pdf";

            Path destino = diretorio.resolve(nome).normalize();

            Files.write(
                    destino,
                    dados,
                    StandardOpenOption.CREATE_NEW
            );

            return nome;

        } catch (ResponseStatusException e) {
            throw e;

        } catch (Exception e) {
            throw new IllegalStateException(
                    "Falha ao armazenar o currículo.", e
            );
        }
    }

    // =========================================================
    // ABRIR PDF
    // =========================================================

    public Resource abrir(String nome) {

        try {
            Path arquivo = diretorio.resolve(nome).normalize();

            if (!arquivo.startsWith(diretorio)
                    || !arquivo.getFileName().toString()
                            .matches("[a-fA-F0-9-]{36}\\.pdf")
                    || !Files.isRegularFile(arquivo)) {

                throw new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Currículo não encontrado."
                );
            }

            return new UrlResource(arquivo.toUri());

        } catch (ResponseStatusException e) {
            throw e;

        } catch (Exception e) {
            throw new IllegalStateException(
                    "Falha ao consultar o currículo.", e
            );
        }
    }

    // =========================================================
    // LIMPAR ARQUIVO APÓS FALHA DE CADASTRO
    // =========================================================

    public void apagar(String nome) {
        try {
            Path arquivo = diretorio.resolve(nome).normalize();

            if (arquivo.startsWith(diretorio)) {
                Files.deleteIfExists(arquivo);
            }

        } catch (Exception e) {
            throw new IllegalStateException(
                    "Falha ao limpar currículo não utilizado.", e
            );
        }
    }
}
