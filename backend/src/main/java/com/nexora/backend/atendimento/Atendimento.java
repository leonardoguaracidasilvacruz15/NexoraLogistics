package com.nexora.backend.atendimento;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "nexo_atendimentos", schema = "nexora")
public class Atendimento {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // =========================================================
    // USUÁRIO QUE ABRIU O ATENDIMENTO
    // =========================================================

    @Column(name = "usuario_id", nullable = false)
    private Long usuarioId;

    // Mantido temporariamente por compatibilidade
    // com os atendimentos antigos do Cliente
    @Column(name = "cliente_id")
    private Long clienteId;

    // =========================================================
    // DADOS DO ATENDIMENTO
    // =========================================================

    @Column(name = "tipo", nullable = false)
    private String tipo;

    @Column(name = "assunto", nullable = false)
    private String assunto;

    @Column(name = "descricao", nullable = false)
    private String descricao;

    @Column(name = "arquivo_url")
    private String arquivoUrl;

    @Column(name = "status", nullable = false)
    private String status;

    @Column(name = "criado_em", nullable = false)
    private LocalDateTime criadoEm;

    @Column(name = "atualizado_em", nullable = false)
    private LocalDateTime atualizadoEm;


    // =========================================================
    // GETTERS
    // =========================================================

    public Long getId() {
        return id;
    }

    public Long getUsuarioId() {
        return usuarioId;
    }

    public Long getClienteId() {
        return clienteId;
    }

    public String getTipo() {
        return tipo;
    }

    public String getAssunto() {
        return assunto;
    }

    public String getDescricao() {
        return descricao;
    }

    public String getArquivoUrl() {
        return arquivoUrl;
    }

    public String getStatus() {
        return status;
    }

    public LocalDateTime getCriadoEm() {
        return criadoEm;
    }

    public LocalDateTime getAtualizadoEm() {
        return atualizadoEm;
    }


    // =========================================================
    // SETTERS
    // =========================================================

    public void setUsuarioId(Long usuarioId) {
        this.usuarioId = usuarioId;
    }

    public void setClienteId(Long clienteId) {
        this.clienteId = clienteId;
    }

    public void setTipo(String tipo) {
        this.tipo = tipo;
    }

    public void setAssunto(String assunto) {
        this.assunto = assunto;
    }

    public void setDescricao(String descricao) {
        this.descricao = descricao;
    }

    public void setArquivoUrl(String arquivoUrl) {
        this.arquivoUrl = arquivoUrl;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public void setCriadoEm(LocalDateTime criadoEm) {
        this.criadoEm = criadoEm;
    }

    public void setAtualizadoEm(LocalDateTime atualizadoEm) {
        this.atualizadoEm = atualizadoEm;
    }
}