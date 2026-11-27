package com.nexora.backend.contratacao;

import com.nexora.backend.cliente.cadastro.Cliente;
import com.nexora.backend.cliente.cadastro.ClienteRepository;
import com.nexora.backend.fluxoservico.EtapaServicoService;

import jakarta.transaction.Transactional;

import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ContratacaoService {

    private final ContratacaoRepository contratacaoRepository;
    private final ClienteRepository clienteRepository;
    private final EtapaServicoService etapaServicoService;


    // =========================================================
    // CONSTRUTOR / INJEÇÃO DE DEPENDÊNCIAS
    // =========================================================

    public ContratacaoService(
            ContratacaoRepository contratacaoRepository,
            ClienteRepository clienteRepository,
            EtapaServicoService etapaServicoService
    ) {
        this.contratacaoRepository = contratacaoRepository;
        this.clienteRepository = clienteRepository;
        this.etapaServicoService = etapaServicoService;
    }


    // =========================================================
    // CRIAR CONTRATAÇÃO
    // =========================================================

    @Transactional
    public ContratacaoResponse criar(
            Long usuarioId,
            ContratacaoRequest request
    ) {

        // ---------------------------------------------------------
        // DESCOBRIR QUAL CLIENTE PERTENCE AO USUÁRIO AUTENTICADO
        // ---------------------------------------------------------

        Cliente cliente = clienteRepository
                .findByUsuarioId(usuarioId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Cliente não encontrado."
                        )
                );


        // ---------------------------------------------------------
        // CRIAR ENTITY
        // ---------------------------------------------------------

        Contratacao contratacao = new Contratacao();

        contratacao.setClienteId(cliente.getId());


        // ORIGEM

        contratacao.setOrigemCep(
                request.getOrigemCep()
        );

        contratacao.setOrigemLogradouro(
                request.getOrigemLogradouro()
        );

        contratacao.setOrigemNumero(
                request.getOrigemNumero()
        );

        contratacao.setOrigemComplemento(
                request.getOrigemComplemento()
        );

        contratacao.setOrigemBairro(
                request.getOrigemBairro()
        );

        contratacao.setOrigemCidade(
                request.getOrigemCidade()
        );

        contratacao.setOrigemUf(
                request.getOrigemUf()
        );


        // DESTINO

        contratacao.setDestinoCep(
                request.getDestinoCep()
        );

        contratacao.setDestinoLogradouro(
                request.getDestinoLogradouro()
        );

        contratacao.setDestinoNumero(
                request.getDestinoNumero()
        );

        contratacao.setDestinoComplemento(
                request.getDestinoComplemento()
        );

        contratacao.setDestinoBairro(
                request.getDestinoBairro()
        );

        contratacao.setDestinoCidade(
                request.getDestinoCidade()
        );

        contratacao.setDestinoUf(
                request.getDestinoUf()
        );


        // CARGA

        contratacao.setTipoCarga(
                request.getTipoCarga()
        );

        contratacao.setDescricaoCarga(
                request.getDescricaoCarga()
        );

        contratacao.setPesoTotal(
                request.getPesoTotal()
        );

        contratacao.setQuantidadeVolumes(
                request.getQuantidadeVolumes()
        );

        contratacao.setComprimento(
                request.getComprimento()
        );

        contratacao.setLargura(
                request.getLargura()
        );

        contratacao.setAltura(
                request.getAltura()
        );


        // TRANSPORTE

        contratacao.setDataDesejada(
                request.getDataDesejada()
        );

        contratacao.setPeriodoPreferencial(
                request.getPeriodoPreferencial()
        );

        contratacao.setObservacoes(
                request.getObservacoes()
        );


        // ---------------------------------------------------------
        // DADOS CONTROLADOS PELO BACKEND
        // ---------------------------------------------------------

        LocalDateTime agora = LocalDateTime.now();

        contratacao.setStatus("SOLICITADO");
        contratacao.setCriadoEm(agora);
        contratacao.setAtualizadoEm(agora);


        // ---------------------------------------------------------
        // SALVAR CONTRATAÇÃO
        // ---------------------------------------------------------

        Contratacao contratacaoSalva =
                contratacaoRepository.save(contratacao);


        // ---------------------------------------------------------
        // CRIAR PRIMEIRA ETAPA DO FLUXO
        // ---------------------------------------------------------

        etapaServicoService.criarEtapa(
                contratacaoSalva.getId(),
                "SOLICITACAO"
        );


        // ---------------------------------------------------------
        // ENTITY -> RESPONSE DTO
        // ---------------------------------------------------------

        return new ContratacaoResponse(contratacaoSalva);
    }


    // =========================================================
    // LISTAR CONTRATAÇÕES DO CLIENTE
    // =========================================================

    public List<ContratacaoResponse> listarPorUsuario(
            Long usuarioId
    ) {

        Cliente cliente = clienteRepository
                .findByUsuarioId(usuarioId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Cliente não encontrado."
                        )
                );

        return contratacaoRepository
                .findByClienteIdOrderByCriadoEmDesc(
                        cliente.getId()
                )
                .stream()
                .map(ContratacaoResponse::new)
                .toList();
    }
}