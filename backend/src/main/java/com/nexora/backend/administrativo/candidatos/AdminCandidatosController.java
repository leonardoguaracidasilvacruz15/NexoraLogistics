
package com.nexora.backend.administrativo.candidatos;

import jakarta.validation.Valid;

import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
public class AdminCandidatosController {

    private final AdminCandidatosService service;

    public AdminCandidatosController(
            AdminCandidatosService service
    ) {
        this.service = service;
    }

    // =========================================================
    // PÚBLICO — TRABALHE CONOSCO
    // =========================================================

    @PostMapping(
            value = "/api/trabalhe-conosco/candidaturas",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<AdminCandidatoResponse> cadastrar(
            @Valid @RequestPart("dados")
            AdminCandidatoRequest request,

            @RequestPart("curriculo")
            MultipartFile curriculo
    ) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(service.cadastrar(request, curriculo));
    }

    // =========================================================
    // ADMIN — LISTAR
    // =========================================================

    @GetMapping("/api/adm/candidatos")
    public ResponseEntity<List<AdminCandidatoResponse>> listar() {

        return ResponseEntity.ok(service.listar());
    }

    // =========================================================
    // ADMIN — FILTRAR POR STATUS
    // =========================================================

    @GetMapping("/api/adm/candidatos/status/{status}")
    public ResponseEntity<List<AdminCandidatoResponse>>
    listarPorStatus(@PathVariable String status) {

        return ResponseEntity.ok(service.listarPorStatus(status));
    }

    // =========================================================
    // ADMIN — CONSULTAR
    // =========================================================

    @GetMapping("/api/adm/candidatos/{id}")
    public ResponseEntity<AdminCandidatoResponse> buscar(
            @PathVariable Long id
    ) {

        return ResponseEntity.ok(service.buscarPorId(id));
    }

    // =========================================================
    // ADMIN — VISUALIZAR CURRÍCULO PDF
    // =========================================================

    @GetMapping("/api/adm/candidatos/{id}/curriculo")
    public ResponseEntity<Resource> curriculo(
            @PathVariable Long id
    ) {

        Resource arquivo = service.consultarCurriculo(id);

        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        "inline; filename=\"curriculo.pdf\""
                )
                .body(arquivo);
    }

    // =========================================================
    // ADMIN — AGENDAR ENTREVISTA
    // =========================================================

    @PostMapping("/api/adm/candidatos/{id}/agendar")
    public ResponseEntity<AdminCandidatoResponse> agendar(
            @PathVariable Long id,
            @Valid @RequestBody
            AdminCandidatoRequest.Entrevista request
    ) {

        return ResponseEntity.ok(
                service.agendar(id, request.dataHora())
        );
    }

    // =========================================================
    // ADMIN — ENTREVISTADO
    // =========================================================

    @PostMapping("/api/adm/candidatos/{id}/entrevistado")
    public ResponseEntity<AdminCandidatoResponse> entrevistado(
            @PathVariable Long id
    ) {

        return ResponseEntity.ok(
                service.marcarEntrevistado(id)
        );
    }

    // =========================================================
    // ADMIN — APROVAR
    // =========================================================

    @PostMapping("/api/adm/candidatos/{id}/aprovar")
    public ResponseEntity<AdminCandidatoResponse> aprovar(
            @PathVariable Long id
    ) {

        return ResponseEntity.ok(service.aprovar(id));
    }

    // =========================================================
    // ADMIN — REPROVAR
    // =========================================================

    @PostMapping("/api/adm/candidatos/{id}/reprovar")
    public ResponseEntity<AdminCandidatoResponse> reprovar(
            @PathVariable Long id
    ) {

        return ResponseEntity.ok(service.reprovar(id));
    }
}
