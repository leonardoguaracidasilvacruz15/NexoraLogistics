package com.nexora.backend.cliente.cadastro;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cadastro/cliente")
public class CadastroClienteController {

    private final CadastroClienteService cadastroClienteService;


    public CadastroClienteController(
            CadastroClienteService cadastroClienteService
    ) {

        this.cadastroClienteService =
                cadastroClienteService;
    }


    @PostMapping
    public ResponseEntity<?> cadastrar(
            @Valid
            @RequestBody CadastroClienteRequest request
    ) {

        Cliente cliente =
                cadastroClienteService.cadastrar(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(cliente);
    }
}