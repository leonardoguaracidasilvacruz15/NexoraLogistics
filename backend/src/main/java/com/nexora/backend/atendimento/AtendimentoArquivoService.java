package com.nexora.backend.atendimento;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;


@Service
public class AtendimentoArquivoService {

    private static final long TAMANHO_MAXIMO =
            5L * 1024L * 1024L;

    private static final Set<String> EXTENSOES_PERMITIDAS =
            Set.of(
                    ".pdf",
                    ".jpg",
                    ".jpeg",
                    ".png"
            );

    private final Path diretorio;


    // ============================================================
    // CONSTRUTOR
    // ============================================================

    public AtendimentoArquivoService(

            @Value(
                    "${nexora.upload.atendimentos-dir:uploads/atendimentos}"
            )
            String diretorio
    ) {

        try {

            this.diretorio =
                    Paths.get(diretorio)
                            .toAbsolutePath()
                            .normalize();

            Files.createDirectories(
                    this.diretorio
            );

        } catch (IOException e) {

            throw new IllegalStateException(
                    "Não foi possível criar o diretório de atendimentos.",
                    e
            );
        }
    }


    // ============================================================
    // SALVAR ARQUIVO
    // ============================================================

    public String salvar(
            MultipartFile arquivo
    ) {

        validar(
                arquivo
        );

        String extensao =
                obterExtensao(
                        arquivo.getOriginalFilename()
                );

        String nomeArquivo =
                UUID.randomUUID()
                        + extensao;

        Path destino =
                diretorio
                        .resolve(
                                nomeArquivo
                        )
                        .normalize();

        if (
                !destino.startsWith(
                        diretorio
                )
        ) {

            throw new IllegalArgumentException(
                    "Caminho de arquivo inválido."
            );
        }

        try {

            Files.copy(
                    arquivo.getInputStream(),
                    destino,
                    StandardCopyOption.REPLACE_EXISTING
            );

            return nomeArquivo;

        } catch (IOException e) {

            throw new IllegalStateException(
                    "Não foi possível salvar o arquivo.",
                    e
            );
        }
    }


    // ============================================================
    // CARREGAR ARQUIVO
    // ============================================================

    public Resource carregar(
            String nomeArquivo
    ) {

        try {

            Path caminho =
                    diretorio
                            .resolve(
                                    nomeArquivo
                            )
                            .normalize();

            if (
                    !caminho.startsWith(
                            diretorio
                    )
            ) {

                throw new IllegalArgumentException(
                        "Caminho de arquivo inválido."
                );
            }

            Resource resource =
                    new UrlResource(
                            caminho.toUri()
                    );

            if (
                    !resource.exists()
                    ||
                    !resource.isReadable()
            ) {

                throw new IllegalArgumentException(
                        "Arquivo não encontrado."
                );
            }

            return resource;

        } catch (IOException e) {

            throw new IllegalStateException(
                    "Não foi possível carregar o arquivo.",
                    e
            );
        }
    }


    // ============================================================
    // DETECTAR TIPO
    // ============================================================

    public MediaType detectarTipo(
            String nomeArquivo
    ) {

        String extensao =
                obterExtensao(
                        nomeArquivo
                );

        return switch (extensao) {

            case ".pdf" ->
                    MediaType.APPLICATION_PDF;

            case ".jpg", ".jpeg" ->
                    MediaType.IMAGE_JPEG;

            case ".png" ->
                    MediaType.IMAGE_PNG;

            default ->
                    MediaType.APPLICATION_OCTET_STREAM;
        };
    }


    // ============================================================
    // VALIDAR ARQUIVO
    // ============================================================

    private void validar(
            MultipartFile arquivo
    ) {

        if (
                arquivo == null
                ||
                arquivo.isEmpty()
        ) {

            throw new IllegalArgumentException(
                    "Arquivo vazio."
            );
        }


        if (
                arquivo.getSize()
                        > TAMANHO_MAXIMO
        ) {

            throw new IllegalArgumentException(
                    "O arquivo deve ter no máximo 5 MB."
            );
        }


        String extensao =
                obterExtensao(
                        arquivo.getOriginalFilename()
                );


        if (
                !EXTENSOES_PERMITIDAS
                        .contains(
                                extensao
                        )
        ) {

            throw new IllegalArgumentException(
                    "Formato de arquivo não permitido."
            );
        }


        String contentType =
                arquivo.getContentType();


        if (
                contentType == null
        ) {

            throw new IllegalArgumentException(
                    "Tipo do arquivo não identificado."
            );
        }


        boolean permitido =

                contentType.equals(
                        "application/pdf"
                )

                ||

                contentType.equals(
                        "image/jpeg"
                )

                ||

                contentType.equals(
                        "image/jpg"
                )

                ||

                contentType.equals(
                        "image/png"
                );


        if (
                !permitido
        ) {

            throw new IllegalArgumentException(
                    "Tipo de arquivo não permitido."
            );
        }
    }


    // ============================================================
    // PEGAR EXTENSÃO
    // ============================================================

    private String obterExtensao(
            String nomeArquivo
    ) {

        if (
                nomeArquivo == null
        ) {

            return "";
        }


        int ponto =
                nomeArquivo.lastIndexOf(
                        '.'
                );


        if (
                ponto < 0
                ||
                ponto ==
                        nomeArquivo.length() - 1
        ) {

            return "";
        }


        return nomeArquivo
                .substring(
                        ponto
                )
                .toLowerCase(
                        Locale.ROOT
                );
    }
}