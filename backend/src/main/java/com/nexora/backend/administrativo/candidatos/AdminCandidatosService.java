
package com.nexora.backend.administrativo.candidatos;

import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

@Service
public class AdminCandidatosService {

    private static final Set<String> STATUS_VALIDOS = Set.of(
            "RECEBIDO",
            "ENTREVISTA_AGENDADA",
            "ENTREVISTADO",
            "APROVADO",
            "REPROVADO"
    );

    private final CandidatoRepository repository;
    private final CandidatoArquivoService arquivos;

    public AdminCandidatosService(
            CandidatoRepository repository,
            CandidatoArquivoService arquivos
    ) {
        this.repository = repository;
        this.arquivos = arquivos;
    }

    // =========================================================
    // RECEBER CANDIDATURA DO TRABALHE CONOSCO
    // =========================================================

    @Transactional
    public AdminCandidatoResponse cadastrar(
            AdminCandidatoRequest request,
            MultipartFile curriculo
    ) {

        String nomeArquivo = arquivos.salvar(curriculo);

        try {
            Candidato candidato = new Candidato();

            candidato.setNome(request.nome().trim());
            candidato.setEmail(request.email().trim());
            candidato.setTelefone(
                    request.telefone() == null
                            ? null
                            : request.telefone().trim()
            );
            candidato.setVaga(request.vaga().trim());
            candidato.setCurriculoArquivo(nomeArquivo);
            candidato.setStatus("RECEBIDO");

            LocalDateTime agora = LocalDateTime.now();

            candidato.setCriadoEm(agora);
            candidato.setAtualizadoEm(agora);

            return AdminCandidatoResponse.from(
                    repository.saveAndFlush(candidato)
            );

        } catch (RuntimeException e) {
            arquivos.apagar(nomeArquivo);
            throw e;
        }
    }

    // =========================================================
    // LISTAR CANDIDATOS
    // =========================================================

    @Transactional(readOnly = true)
    public List<AdminCandidatoResponse> listar() {

        return repository.findAllByOrderByCriadoEmDesc()
                .stream()
                .map(AdminCandidatoResponse::from)
                .toList();
    }

    // =========================================================
    // FILTRAR POR STATUS
    // =========================================================

    @Transactional(readOnly = true)
    public List<AdminCandidatoResponse> listarPorStatus(
            String status
    ) {

        if (!STATUS_VALIDOS.contains(status)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Status inválido."
            );
        }

        return repository.findByStatusOrderByCriadoEmDesc(status)
                .stream()
                .map(AdminCandidatoResponse::from)
                .toList();
    }

    // =========================================================
    // BUSCAR POR ID
    // =========================================================

    @Transactional(readOnly = true)
    public AdminCandidatoResponse buscarPorId(Long id) {
        return AdminCandidatoResponse.from(buscarEntidade(id));
    }

    // =========================================================
    // CONSULTAR CURRÍCULO
    // =========================================================

    @Transactional(readOnly = true)
    public Resource consultarCurriculo(Long id) {

        Candidato candidato = buscarEntidade(id);

        return arquivos.abrir(candidato.getCurriculoArquivo());
    }

    // =========================================================
    // AGENDAR ENTREVISTA
    // =========================================================

    @Transactional
    public AdminCandidatoResponse agendar(
            Long id,
            LocalDateTime dataHora
    ) {

        Candidato candidato = buscarEntidade(id);

        if (!"RECEBIDO".equals(candidato.getStatus())
                && !"ENTREVISTA_AGENDADA".equals(
                        candidato.getStatus()
                )) {

            throw conflito(
                    "Não é possível agendar entrevista nesse status."
            );
        }

        if (dataHora == null
                || !dataHora.isAfter(LocalDateTime.now())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "A entrevista deve ter uma data futura."
            );
        }

        candidato.setEntrevistaEm(dataHora);
        candidato.setStatus("ENTREVISTA_AGENDADA");

        return salvar(candidato);
    }

    // =========================================================
    // MARCAR COMO ENTREVISTADO
    // =========================================================

    @Transactional
    public AdminCandidatoResponse marcarEntrevistado(Long id) {

        Candidato candidato = buscarEntidade(id);

        if (!"ENTREVISTA_AGENDADA".equals(
                candidato.getStatus()
        )) {
            throw conflito(
                    "É necessário agendar uma entrevista primeiro."
            );
        }

        candidato.setStatus("ENTREVISTADO");

        return salvar(candidato);
    }

    // =========================================================
    // APROVAR
    // =========================================================

    @Transactional
    public AdminCandidatoResponse aprovar(Long id) {

        Candidato candidato = buscarEntidade(id);

        if (!"ENTREVISTADO".equals(candidato.getStatus())) {
            throw conflito(
                    "Somente candidatos entrevistados podem ser aprovados."
            );
        }

        candidato.setStatus("APROVADO");

        return salvar(candidato);
    }

    // =========================================================
    // REPROVAR
    // =========================================================

    @Transactional
    public AdminCandidatoResponse reprovar(Long id) {

        Candidato candidato = buscarEntidade(id);

        if (!"ENTREVISTADO".equals(candidato.getStatus())) {
            throw conflito(
                    "Somente candidatos entrevistados podem ser reprovados."
            );
        }

        candidato.setStatus("REPROVADO");

        return salvar(candidato);
    }

    // =========================================================
    // MÉTODOS AUXILIARES
    // =========================================================

    private Candidato buscarEntidade(Long id) {

        return repository.findById(id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Candidato não encontrado."
                        )
                );
    }

    private AdminCandidatoResponse salvar(Candidato candidato) {

        candidato.setAtualizadoEm(LocalDateTime.now());

        return AdminCandidatoResponse.from(
                repository.save(candidato)
        );
    }

    private ResponseStatusException conflito(String mensagem) {
        return new ResponseStatusException(
                HttpStatus.CONFLICT,
                mensagem
        );
    }
}
