package com.nexora.backend.autenticacao.model;

import jakarta.persistence.*;

import java.time.LocalDateTime;


@Entity
@Table(
        name = "nexo_pins_seguranca",
        schema = "nexora"
)
public class PinSeguranca {


    // ============================================================
    // ID
    // ============================================================

    @Id
    @GeneratedValue(
            strategy = GenerationType.IDENTITY
    )
    private Long id;


    // ============================================================
    // USUÁRIO
    // ============================================================

    @Column(name = "usuario_id")
    private Long usuarioId;


    // ============================================================
    // HASH DO PIN
    // ============================================================

    @Column(name = "pin_hash")
    private String pinHash;


    // ============================================================
    // VALIDADE
    // ============================================================

    @Column(name = "valido_ate")
    private LocalDateTime validoAte;


    // ============================================================
    // SITUAÇÃO
    // ============================================================

    private Boolean utilizado;


    // ============================================================
    // DATA DE CRIAÇÃO
    // ============================================================

    @Column(name = "criado_em")
    private LocalDateTime criadoEm;


    // ============================================================
    // GETTERS
    // ============================================================

    public Long getId() {
        return id;
    }


    public Long getUsuarioId() {
        return usuarioId;
    }


    public String getPinHash() {
        return pinHash;
    }


    public LocalDateTime getValidoAte() {
        return validoAte;
    }


    public Boolean getUtilizado() {
        return utilizado;
    }


    public LocalDateTime getCriadoEm() {
        return criadoEm;
    }


    // ============================================================
    // SETTERS
    // ============================================================

    public void setUsuarioId(
            Long usuarioId
    ) {
        this.usuarioId = usuarioId;
    }


    public void setPinHash(
            String pinHash
    ) {
        this.pinHash = pinHash;
    }


    public void setValidoAte(
            LocalDateTime validoAte
    ) {
        this.validoAte = validoAte;
    }


    public void setUtilizado(
            Boolean utilizado
    ) {
        this.utilizado = utilizado;
    }


    public void setCriadoEm(
            LocalDateTime criadoEm
    ) {
        this.criadoEm = criadoEm;
    }
}