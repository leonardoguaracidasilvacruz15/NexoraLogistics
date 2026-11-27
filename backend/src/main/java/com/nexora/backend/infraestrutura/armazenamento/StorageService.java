package com.nexora.backend.infraestrutura.armazenamento;

import org.springframework.web.multipart.MultipartFile;

public interface StorageService {

    String salvar(
            MultipartFile arquivo,
            Long usuarioId,
            String tipoDocumento
    );

    void remover(
            String chaveArquivo
    );

    String gerarUrlTemporaria(
            String chaveArquivo
    );
}