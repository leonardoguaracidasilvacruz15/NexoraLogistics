
package com.nexora.backend.setores;

import jakarta.persistence.*;

@Entity
@Table(name = "nexo_setores", schema = "nexora")
public class Setor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "usuario_id")
    private Long usuarioId;

    @Column(name = "nome_setor")
    private String nomeSetor;

    private String cargo;

    @Column(name = "nivel_acesso")
    private Integer nivelAcesso;

    public Long getId() {
        return id;
    }

    public Long getUsuarioId() {
        return usuarioId;
    }

    public String getNomeSetor() {
        return nomeSetor;
    }

    public String getCargo() {
        return cargo;
    }

    public Integer getNivelAcesso() {
        return nivelAcesso;
    }

    public void setUsuarioId(Long usuarioId) {
        this.usuarioId = usuarioId;
    }

    public void setNomeSetor(String nomeSetor) {
        this.nomeSetor = nomeSetor;
    }

    public void setCargo(String cargo) {
        this.cargo = cargo;
    }

    public void setNivelAcesso(Integer nivelAcesso) {
        this.nivelAcesso = nivelAcesso;
    }
}
