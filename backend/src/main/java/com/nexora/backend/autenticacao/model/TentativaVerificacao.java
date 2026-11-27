package com.nexora.backend.autenticacao.model;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "nexo_tentativas_verificacao", schema = "nexora")
public class TentativaVerificacao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "usuario_id")
    private Long usuarioId;

    @Column(name = "tipo_verificacao")
    private String tipoVerificacao;

    private Boolean sucesso;

    @Column(name = "data_hora")
    private LocalDateTime dataHora;


    public Long getId() {
        return id;
    }

    public Long getUsuarioId() {
        return usuarioId;
    }

    public String getTipoVerificacao() {
        return tipoVerificacao;
    }

    public Boolean getSucesso() {
        return sucesso;
    }

    public LocalDateTime getDataHora() {
        return dataHora;
    }


    public void setUsuarioId(Long usuarioId) {
        this.usuarioId = usuarioId;
    }

    public void setTipoVerificacao(String tipoVerificacao) {
        this.tipoVerificacao = tipoVerificacao;
    }

    public void setSucesso(Boolean sucesso) {
        this.sucesso = sucesso;
    }

    public void setDataHora(LocalDateTime dataHora) {
        this.dataHora = dataHora;
    }
}