package com.nexora.backend.motorista.servicos;

import com.nexora.backend.motorista.cadastro.CadastroMotoristaRepository;
import com.nexora.backend.motorista.cadastro.Motorista;
import com.nexora.backend.contratacao.Contratacao;
import com.nexora.backend.contratacao.ContratacaoRepository;

import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ServicosService {

    private final com.nexora.backend.reboque.ChamadoReboqueRepository chamadosReboque;
    private final ServicosRepository servicosRepository;
    private final ContratacaoRepository contratacaoRepository;
    private final CadastroMotoristaRepository motoristaRepository;

    // =========================================================
    // CONSTRUTOR / INJEÇÃO DE DEPENDÊNCIAS
    // =========================================================

    public ServicosService(
            ServicosRepository servicosRepository,
            ContratacaoRepository contratacaoRepository,
            CadastroMotoristaRepository motoristaRepository,
            com.nexora.backend.reboque.ChamadoReboqueRepository chamadosReboque
    ) {
        this.chamadosReboque=chamadosReboque;
        this.servicosRepository = servicosRepository;
        this.contratacaoRepository = contratacaoRepository;
        this.motoristaRepository = motoristaRepository;
    }

    // =========================================================
    // LISTAR SERVIÇOS DISPONÍVEIS
    // =========================================================

    public List<ServicosResponse> listarDisponiveis() {
        return servicosRepository
                .findByStatusOrderByLiberadoEmDesc("LIBERADO")
                .stream()
                .map(servico -> {
                    Contratacao contratacao = contratacaoRepository
                            .findById(servico.getContratacaoId())
                            .orElseThrow(() -> new IllegalArgumentException(
                                    "Contratação não encontrada."
                            ));

                    return new ServicosResponse(servico, contratacao);
                })
                .toList();
    }

    // =========================================================
    // ACEITAR SERVIÇO
    // =========================================================

    @Transactional
    public ServicosResponse aceitar(Long usuarioId, ServicosRequest request) {

        // ---------------------------------------------------------
        // DESCOBRIR MOTORISTA PELO USUÁRIO AUTENTICADO
        // ---------------------------------------------------------

        Motorista motorista = motoristaRepository
                .findByUsuarioId(usuarioId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Motorista não encontrado."
                ));

        motorista=motoristaRepository.bloquear(motorista.getId()).orElseThrow();
        if(chamadosReboque.existsByMotoristaIdAndStatusIn(motorista.getId(),List.of("ACEITO","EM_ATENDIMENTO")))
            throw new IllegalStateException("Conclua o reboque atual antes de aceitar uma viagem de carga.");

        // ---------------------------------------------------------
        // BUSCAR ORDEM COM BLOQUEIO CONTRA ACEITAÇÕES SIMULTÂNEAS
        // ---------------------------------------------------------

        Servicos servico = servicosRepository
                .buscarParaAceitar(request.getContratacaoId())
                .orElseThrow(() -> new IllegalArgumentException(
                        "Ordem de serviço não encontrada."
                ));

        // ---------------------------------------------------------
        // VERIFICAR SE AINDA ESTÁ LIBERADO
        // ---------------------------------------------------------

        if (!"LIBERADO".equals(servico.getStatus())) {
            throw new IllegalArgumentException(
                    "Este serviço não está mais disponível."
            );
        }

        // ---------------------------------------------------------
        // BUSCAR CONTRATAÇÃO
        // ---------------------------------------------------------

        Contratacao contratacao = contratacaoRepository
                .findById(servico.getContratacaoId())
                .orElseThrow(() -> new IllegalArgumentException(
                        "Contratação não encontrada."
                ));

        // ---------------------------------------------------------
        // DATA / HORA DA ACEITAÇÃO
        // ---------------------------------------------------------

        LocalDateTime agora = LocalDateTime.now();

        // ---------------------------------------------------------
        // VINCULAR MOTORISTA AO SERVIÇO
        // ---------------------------------------------------------

        servico.setMotoristaId(motorista.getId());
        servico.setStatus("ACEITO");
        servico.setAceitoEm(agora);
        servico.setAtualizadoEm(agora);

        // ---------------------------------------------------------
        // ATUALIZAR CONTRATAÇÃO
        // ---------------------------------------------------------

        contratacao.setStatus("MOTORISTA_DESIGNADO");
        contratacao.setAtualizadoEm(agora);

        // ---------------------------------------------------------
        // SALVAR SERVIÇO E CONTRATAÇÃO
        // ---------------------------------------------------------

        Servicos servicoSalvo = servicosRepository.save(servico);
        contratacaoRepository.save(contratacao);

        // ---------------------------------------------------------
        // ENTITY -> RESPONSE
        // ---------------------------------------------------------

        return new ServicosResponse(servicoSalvo, contratacao);
    }

    // =========================================================
    // LISTAR SERVIÇOS DO MOTORISTA
    // =========================================================

    public List<ServicosResponse> listarAceitos(Long usuarioId) {

        // ---------------------------------------------------------
        // DESCOBRIR MOTORISTA PELO USUÁRIO AUTENTICADO
        // ---------------------------------------------------------

        Motorista motorista = motoristaRepository
                .findByUsuarioId(usuarioId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Motorista não encontrado."
                ));

        // ---------------------------------------------------------
        // BUSCAR SERVIÇOS DO MOTORISTA
        // ---------------------------------------------------------

        return servicosRepository
                .findByMotoristaIdOrderByAceitoEmDesc(motorista.getId())
                .stream()
                .map(servico -> {
                    Contratacao contratacao = contratacaoRepository
                            .findById(servico.getContratacaoId())
                            .orElseThrow(() -> new IllegalArgumentException(
                                    "Contratação não encontrada."
                            ));

                    return new ServicosResponse(servico, contratacao);
                })
                .toList();
    }
}
