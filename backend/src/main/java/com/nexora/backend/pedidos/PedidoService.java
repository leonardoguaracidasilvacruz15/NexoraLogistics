package com.nexora.backend.pedidos;

import com.nexora.backend.cliente.cadastro.Cliente;
import com.nexora.backend.cliente.cadastro.ClienteRepository;

import com.nexora.backend.motorista.cadastro.CadastroMotoristaRepository;
import com.nexora.backend.motorista.cadastro.Motorista;

import com.nexora.backend.contratacao.Contratacao;
import com.nexora.backend.contratacao.ContratacaoRepository;

import com.nexora.backend.autenticacao.model.UsuarioAuth;
import com.nexora.backend.autenticacao.repository.UsuarioAuthRepository;

import com.nexora.backend.motorista.servicos.Servicos;
import com.nexora.backend.motorista.servicos.ServicosRepository;

import jakarta.transaction.Transactional;

import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class PedidoService {

    private final PedidoRepository pedidoRepository;

    private final ClienteRepository clienteRepository;

    private final ContratacaoRepository contratacaoRepository;

    private final ServicosRepository servicosRepository;

    private final CadastroMotoristaRepository motoristaRepository;

    private final UsuarioAuthRepository usuarioAuthRepository;


    // =========================================================
    // CONSTRUTOR / INJEÇÃO DE DEPENDÊNCIAS
    // =========================================================

    public PedidoService(
            PedidoRepository pedidoRepository,
            ClienteRepository clienteRepository,
            ContratacaoRepository contratacaoRepository,
            ServicosRepository servicosRepository,
            CadastroMotoristaRepository motoristaRepository,
            UsuarioAuthRepository usuarioAuthRepository
    ) {

        this.pedidoRepository =
                pedidoRepository;

        this.clienteRepository =
                clienteRepository;

        this.contratacaoRepository =
                contratacaoRepository;

        this.servicosRepository =
                servicosRepository;

        this.motoristaRepository =
                motoristaRepository;

        this.usuarioAuthRepository =
                usuarioAuthRepository;
    }


    // =========================================================
    // CRIAR PEDIDO
    // =========================================================

    @Transactional
    public PedidoResponse criar(
            Long usuarioId,
            PedidoRequest request
    ) {

        // ---------------------------------------------------------
        // DESCOBRIR CLIENTE AUTENTICADO
        // ---------------------------------------------------------

        Cliente cliente =
                clienteRepository
                        .findByUsuarioId(
                                usuarioId
                        )
                        .orElseThrow(() ->
                                new IllegalArgumentException(
                                        "Cliente não encontrado."
                                )
                        );


        // ---------------------------------------------------------
        // BUSCAR CONTRATAÇÃO
        // ---------------------------------------------------------

        Contratacao contratacao =
                contratacaoRepository
                        .findById(
                                request.getContratacaoId()
                        )
                        .orElseThrow(() ->
                                new IllegalArgumentException(
                                        "Contratação não encontrada."
                                )
                        );


        // ---------------------------------------------------------
        // VERIFICAR SE PERTENCE AO CLIENTE
        // ---------------------------------------------------------

        if (!contratacao
                .getClienteId()
                .equals(cliente.getId())) {

            throw new IllegalArgumentException(
                    "A contratação não pertence ao cliente autenticado."
            );
        }


        // ---------------------------------------------------------
        // IMPEDIR DUPLICIDADE
        // ---------------------------------------------------------

        if (pedidoRepository.existsByContratacaoId(
                contratacao.getId()
        )) {

            throw new IllegalArgumentException(
                    "Já existe um pedido para esta contratação."
            );
        }


        // ---------------------------------------------------------
        // CRIAR PEDIDO
        // ---------------------------------------------------------

        Pedido pedido =
                new Pedido();


        pedido.setClienteId(
                cliente.getId()
        );


        pedido.setContratacaoId(
                contratacao.getId()
        );


        // ---------------------------------------------------------
        // DATA
        // ---------------------------------------------------------

        LocalDateTime agora =
                LocalDateTime.now();


        pedido.setDataSolicitacao(
                agora
        );


        pedido.setStatus(
                "EM_ANALISE"
        );


        pedido.setCriadoEm(
                agora
        );


        pedido.setAtualizadoEm(
                agora
        );


        // ---------------------------------------------------------
        // NÚMERO DO PEDIDO
        // ---------------------------------------------------------

        String numeroPedido =
                "PED-" +
                agora.getYear() +
                "-" +
                System.currentTimeMillis();


        pedido.setNumero(
                numeroPedido
        );


        // ---------------------------------------------------------
        // SALVAR
        // ---------------------------------------------------------

        Pedido pedidoSalvo =
                pedidoRepository.save(
                        pedido
                );


        // ---------------------------------------------------------
        // RESPONSE
        // ---------------------------------------------------------

        return new PedidoResponse(
                pedidoSalvo,
                contratacao.getStatus(),
                null,
                null
        );
    }


    // =========================================================
    // LISTAR PEDIDOS DO CLIENTE
    // =========================================================

    @Transactional
    public List<PedidoResponse> listarPorUsuario(
            Long usuarioId
    ) {

        // ---------------------------------------------------------
        // CLIENTE AUTENTICADO
        // ---------------------------------------------------------

        Cliente cliente =
                clienteRepository
                        .findByUsuarioId(
                                usuarioId
                        )
                        .orElseThrow(() ->
                                new IllegalArgumentException(
                                        "Cliente não encontrado."
                                )
                        );


        // ---------------------------------------------------------
        // BUSCAR PEDIDOS
        // ---------------------------------------------------------

        return pedidoRepository
                .findByClienteIdOrderByCriadoEmDesc(
                        cliente.getId()
                )
                .stream()
                .map(pedido ->
                        montarResponse(
                                pedido
                        )
                )
                .toList();
    }


    // =========================================================
    // MONTAR RESPONSE COMPLETA
    // =========================================================

    private PedidoResponse montarResponse(
            Pedido pedido
    ) {

        // ---------------------------------------------------------
        // BUSCAR CONTRATAÇÃO
        // ---------------------------------------------------------

        Contratacao contratacao =
                contratacaoRepository
                        .findById(
                                pedido.getContratacaoId()
                        )
                        .orElseThrow(() ->
                                new IllegalArgumentException(
                                        "Contratação não encontrada."
                                )
                        );


        // ---------------------------------------------------------
        // PROCURAR ORDEM DE SERVIÇO
        // ---------------------------------------------------------

        Servicos servico =
                servicosRepository
                        .findByContratacaoId(
                                contratacao.getId()
                        )
                        .orElse(null);


        // ---------------------------------------------------------
        // AINDA NÃO EXISTE ORDEM DE SERVIÇO
        // ---------------------------------------------------------

        if (servico == null) {

            return new PedidoResponse(
                    pedido,
                    contratacao.getStatus(),
                    null,
                    null
            );
        }


        // ---------------------------------------------------------
        // EXISTE OS, MAS NENHUM MOTORISTA ACEITOU
        // ---------------------------------------------------------

        if (servico.getMotoristaId() == null) {

            return new PedidoResponse(
                    pedido,
                    contratacao.getStatus(),
                    null,
                    null
            );
        }


        // ---------------------------------------------------------
        // BUSCAR MOTORISTA
        // ---------------------------------------------------------

        Motorista motorista =
                motoristaRepository
                        .findById(
                                servico.getMotoristaId()
                        )
                        .orElseThrow(() ->
                                new IllegalArgumentException(
                                        "Motorista designado não encontrado."
                                )
                        );


        // ---------------------------------------------------------
        // BUSCAR USUÁRIO DO MOTORISTA
        // ---------------------------------------------------------

        UsuarioAuth usuarioMotorista =
                usuarioAuthRepository
                        .findById(
                                motorista.getUsuarioId()
                        )
                        .orElseThrow(() ->
                                new IllegalArgumentException(
                                        "Usuário do motorista não encontrado."
                                )
                        );


        // ---------------------------------------------------------
        // MONTAR RESPONSE
        // ---------------------------------------------------------

        return new PedidoResponse(
                pedido,
                contratacao.getStatus(),
                motorista,
                usuarioMotorista
        );
    }
}