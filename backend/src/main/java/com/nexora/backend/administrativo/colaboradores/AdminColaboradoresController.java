
package com.nexora.backend.administrativo.colaboradores;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/adm/colaboradores")
public class AdminColaboradoresController {

    private final AdminColaboradoresService service;
    private final ColaboradorExclusaoService exclusao;

    public AdminColaboradoresController(
            AdminColaboradoresService service,ColaboradorExclusaoService exclusao
    ) {
        this.service = service;this.exclusao=exclusao;
    }

    // =====================================================
    // LISTAR
    // =====================================================

    @GetMapping
    public ResponseEntity<List<AdminColaboradorResponse>>
    listar() {

        return ResponseEntity.ok(service.listar());
    }

    // =====================================================
    // BUSCAR
    // =====================================================

    @GetMapping("/{id}")
    public ResponseEntity<AdminColaboradorResponse> buscar(
            @PathVariable Long id
    ) {

        return ResponseEntity.ok(service.buscar(id));
    }

    // =====================================================
    // ATUALIZAR
    // =====================================================

    @PutMapping("/{id}")
    public ResponseEntity<AdminColaboradorResponse> atualizar(
            @PathVariable Long id,
            @Valid @RequestBody AdminColaboradorRequest request,
            Authentication authentication
    ) {

        if (authentication == null
                || !authentication.isAuthenticated()) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Autenticação obrigatória"
            );
        }

        return ResponseEntity.ok(
                service.atualizar(
                        id,
                        request,
                        authentication.getName()
                        
                )
        );
    }

    public record Situacao(@jakarta.validation.constraints.NotBlank @jakarta.validation.constraints.Pattern(regexp="ATIVO|INATIVO|AFASTADO") String situacao) {}
    @PatchMapping("/{id}/situacao")
    public AdminColaboradorResponse situacao(@PathVariable Long id,@Valid @RequestBody Situacao request,Authentication auth){return service.situacao(id,request.situacao(),auth.getName());}
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@PathVariable Long id,Authentication auth){exclusao.excluir(id,auth.getName());return ResponseEntity.noContent().build();}
}
