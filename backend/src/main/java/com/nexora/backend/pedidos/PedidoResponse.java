package com.nexora.backend.pedidos;

import com.nexora.backend.motorista.cadastro.Motorista;
import com.nexora.backend.autenticacao.model.UsuarioAuth;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class PedidoResponse {

    private Long id;
    private Long contratacaoId;

    private String numero;
    private LocalDateTime dataSolicitacao;

    private String status;
    private String statusContratacao;

    private LocalDate dataColeta;
    private LocalDate dataEntrega;

    private BigDecimal valor;

    private LocalDateTime criadoEm;
    private LocalDateTime atualizadoEm;


    // =========================================================
    // DADOS PÚBLICOS DO MOTORISTA DESIGNADO
    // =========================================================

    private Long motoristaId;
    private String motoristaNome;
    private String motoristaTelefone;
    private String motoristaCategoriaCnh;
    private String motoristaFotoPerfilUrl;


    // =========================================================
    // CONSTRUTOR PADRÃO
    // =========================================================

    public PedidoResponse(Pedido pedido) {

        this.id = pedido.getId();
        this.contratacaoId = pedido.getContratacaoId();

        this.numero = pedido.getNumero();
        this.dataSolicitacao = pedido.getDataSolicitacao();

        this.status = pedido.getStatus();

        this.dataColeta = pedido.getDataColeta();
        this.dataEntrega = pedido.getDataEntrega();

        this.valor = pedido.getValor();

        this.criadoEm = pedido.getCriadoEm();
        this.atualizadoEm = pedido.getAtualizadoEm();
    }


    // =========================================================
    // CONSTRUTOR COM MOTORISTA
    // =========================================================

    public PedidoResponse(
            Pedido pedido,
            String statusContratacao,
            Motorista motorista,
            UsuarioAuth usuarioMotorista
    ) {

        this(pedido);

        this.statusContratacao =
                statusContratacao;


        // ---------------------------------------------------------
        // MOTORISTA AINDA NÃO DESIGNADO
        // ---------------------------------------------------------

        if (motorista == null) {
            return;
        }


        this.motoristaId =
                motorista.getId();

        this.motoristaTelefone =
                motorista.getTelefone();

        this.motoristaCategoriaCnh =
                motorista.getCategoriaCnh();

        this.motoristaFotoPerfilUrl =
                motorista.getFotoPerfilUrl();


        // ---------------------------------------------------------
        // NOME VEM DO USUÁRIO AUTH
        // ---------------------------------------------------------

        if (usuarioMotorista != null) {

            this.motoristaNome =
                    usuarioMotorista.getNome();
        }
    }


    // =========================================================
    // GETTERS
    // =========================================================

    public Long getId() {
        return id;
    }

    public Long getContratacaoId() {
        return contratacaoId;
    }

    public String getNumero() {
        return numero;
    }

    public LocalDateTime getDataSolicitacao() {
        return dataSolicitacao;
    }

    public String getStatus() {
        return status;
    }

    public String getStatusContratacao() {
        return statusContratacao;
    }

    public LocalDate getDataColeta() {
        return dataColeta;
    }

    public LocalDate getDataEntrega() {
        return dataEntrega;
    }

    public BigDecimal getValor() {
        return valor;
    }

    public LocalDateTime getCriadoEm() {
        return criadoEm;
    }

    public LocalDateTime getAtualizadoEm() {
        return atualizadoEm;
    }

    public Long getMotoristaId() {
        return motoristaId;
    }

    public String getMotoristaNome() {
        return motoristaNome;
    }

    public String getMotoristaTelefone() {
        return motoristaTelefone;
    }

    public String getMotoristaCategoriaCnh() {
        return motoristaCategoriaCnh;
    }

    public String getMotoristaFotoPerfilUrl() {
        return motoristaFotoPerfilUrl;
    }
}