
package com.nexora.backend.administrativo.setores;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/adm/setores")
public class AdminSetoresController {

    private final AdminSetoresService setoresService;

    // =========================================================
    // CONSTRUTOR
    // =========================================================

    public AdminSetoresController(
            AdminSetoresService setoresService
    ) {
        this.setoresService = setoresService;
    }

    // =========================================================
    // LISTAR SETORES E FUNCIONÁRIOS
    // =========================================================

    @GetMapping
    public ResponseEntity<List<AdminSetorResponse>>
    listarTodos() {

        return ResponseEntity.ok(
                setoresService.listarTodos()
        );
    }

    // =========================================================
    // LISTAR COMUNICAÇÕES
    // =========================================================

    @GetMapping("/comunicacoes")
    public ResponseEntity<
            List<AdminSetorResponse.Comunicacao>>
    listarComunicacoes() {

        return ResponseEntity.ok(
                setoresService.listarComunicacoes()
        );
    }

    // =========================================================
    // BUSCAR SETOR POR ID
    // =========================================================

    @GetMapping("/{id}")
    public ResponseEntity<AdminSetorResponse>
    buscarPorId(@PathVariable Long id) {

        return ResponseEntity.ok(
                setoresService.buscarPorId(id)
        );
    }
}
