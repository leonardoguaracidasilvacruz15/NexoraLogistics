
package com.nexora.backend.administrativo.auditoria;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/adm/auditoria")
public class AdminAuditoriaController {

    private final AdminAuditoriaService service;

    public AdminAuditoriaController(
            AdminAuditoriaService service
    ) {
        this.service = service;
    }

    // =====================================================
    // LISTAR E FILTRAR LOGS
    // =====================================================

    @GetMapping
    public ResponseEntity<List<AdminAuditoriaResponse>> listar(
            @RequestParam(required = false) Long usuarioId,
            @RequestParam(required = false) String acao,
            @RequestParam(required = false) String entidade,
            @RequestParam(defaultValue = "0") int pagina,
            @RequestParam(defaultValue = "20") int tamanho,
            @RequestParam(required = false) String setor
    ) {

        return ResponseEntity.ok(
                service.listar(
                        usuarioId,
                        acao,
                        entidade,
                        pagina,
                        tamanho,setor
                )
        );
    }

    // =====================================================
    // TOTAL DE LOGS
    // =====================================================

    @GetMapping("/total")
    public ResponseEntity<Long> total(@RequestParam(required=false) Long usuarioId,@RequestParam(required=false) String acao,@RequestParam(required=false) String entidade,@RequestParam(required=false) String setor) {

        return ResponseEntity.ok(service.total(usuarioId,acao,entidade,setor));
    }
}
