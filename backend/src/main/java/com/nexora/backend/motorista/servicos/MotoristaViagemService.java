package com.nexora.backend.motorista.servicos;

import com.nexora.backend.motorista.cadastro.Motorista;
import com.nexora.backend.motorista.cadastro.CadastroMotoristaRepository;
import com.nexora.backend.contratacao.Contratacao;
import com.nexora.backend.contratacao.ContratacaoRepository;

import org.springframework.stereotype.Service;

import java.util.List;


@Service
public class MotoristaViagemService {


    private final ServicosRepository servicosRepository;

    private final CadastroMotoristaRepository motoristaRepository;

    private final ContratacaoRepository contratacaoRepository;


    // ============================================================
    // CONSTRUTOR
    // ============================================================

    public MotoristaViagemService(
            ServicosRepository servicosRepository,
            CadastroMotoristaRepository motoristaRepository,
            ContratacaoRepository contratacaoRepository
    ) {

        this.servicosRepository =
                servicosRepository;

        this.motoristaRepository =
                motoristaRepository;

        this.contratacaoRepository =
                contratacaoRepository;
    }


    // ============================================================
    // LISTAR VIAGENS DO MOTORISTA
    // ============================================================

    public List<ViagemResponse> listarViagens(
            Long usuarioId
    ) {


        // ========================================================
        // BUSCAR MOTORISTA PELO USUÁRIO DO JWT
        // ========================================================

        Motorista motorista =
                motoristaRepository
                        .findByUsuarioId(
                                usuarioId
                        )
                        .orElseThrow(
                                () ->
                                        new IllegalArgumentException(
                                                "Motorista não encontrado."
                                        )
                        );


        // ========================================================
        // BUSCAR SERVIÇOS VINCULADOS AO MOTORISTA
        // ========================================================

        List<Servicos> servicos =
                servicosRepository
                        .findByMotoristaIdOrderByAceitoEmDesc(
                                motorista.getId()
                        );


        // ========================================================
        // MONTAR VIAGENS
        // ========================================================

        return servicos
                .stream()
                .map(
                        servico -> {

                            Contratacao contratacao =
                                    contratacaoRepository
                                            .findById(
                                                    servico.getContratacaoId()
                                            )
                                            .orElseThrow(
                                                    () ->
                                                            new IllegalArgumentException(
                                                                    "Contratação não encontrada para o serviço "
                                                                            + servico.getId()
                                                                            + "."
                                                            )
                                            );


                            return new ViagemResponse(
                                    servico,
                                    contratacao
                            );
                        }
                )
                .toList();
    }
}