package com.nexora.backend.motorista.cadastro;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;

import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/cadastro/motorista")
public class CadastroMotoristaController {

    private final CadastroMotoristaService cadastroMotoristaService;


    public CadastroMotoristaController(
            CadastroMotoristaService cadastroMotoristaService
    ) {

        this.cadastroMotoristaService =
                cadastroMotoristaService;
    }


    @PostMapping(
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<?> cadastrar(

            @Valid
            @RequestPart("dados")
            CadastroMotoristaRequest request,

            @RequestPart("cnhFrente")
            MultipartFile cnhFrente,

            @RequestPart("cnhVerso")
            MultipartFile cnhVerso,

            @RequestPart("curriculo")
            MultipartFile curriculo,

            @RequestPart("documentoFrente")
            MultipartFile documentoFrente,

            @RequestPart("documentoVerso")
            MultipartFile documentoVerso,

            @RequestPart(
                    value = "fotoPerfil",
                    required = false
            )
            MultipartFile fotoPerfil
    ) {

        Motorista motorista =
                cadastroMotoristaService.cadastrar(
                        request,
                        cnhFrente,
                        cnhVerso,
                        curriculo,
                        documentoFrente,
                        documentoVerso,
                        fotoPerfil
                );


        return ResponseEntity
                .status(
                        HttpStatus.CREATED
                )
                .body(
                        motorista
                );
    }
}