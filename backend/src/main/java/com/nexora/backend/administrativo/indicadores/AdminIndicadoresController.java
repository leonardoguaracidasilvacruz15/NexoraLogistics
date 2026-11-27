
package com.nexora.backend.administrativo.indicadores;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/adm/indicadores")
public class AdminIndicadoresController {

    private final AdminIndicadoresService service;

    public AdminIndicadoresController(
            AdminIndicadoresService service
    ) {
        this.service = service;
    }

    // =====================================================
    // DASHBOARD ADMINISTRATIVO
    // =====================================================

    @GetMapping
    public ResponseEntity<AdminIndicadoresResponse> consultar() {

        return ResponseEntity.ok(service.consultar());
    }
}
