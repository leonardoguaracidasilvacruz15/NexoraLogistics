package com.nexora.backend.autenticacao.model;

import jakarta.persistence.*;

@Entity
@Table(name = "nexo_usuarios_auth", schema = "nexora")
public class UsuarioAuth {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nome;

    private String email;

    @Column(name = "senha_hash")
    private String senhaHash;

    @Column(name = "tipo_usuario")
    private String tipoUsuario;

    private Boolean ativo;

    private Boolean bloqueado;

    @Column(name = "tentativas_login")
    private Integer tentativasLogin;


    public Long getId() {
        return id;
    }

    public String getNome() {
        return nome;
    }

    public String getEmail() {
        return email;
    }

    public String getSenhaHash() {
        return senhaHash;
    }

    public String getTipoUsuario() {
        return tipoUsuario;
    }

    public Boolean getAtivo() {
        return ativo;
    }

    public Boolean getBloqueado() {
        return bloqueado;
    }

    public Integer getTentativasLogin() {
        return tentativasLogin;
    }


    public void setNome(String nome) {
        this.nome = nome;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public void setSenhaHash(String senhaHash) {
        this.senhaHash = senhaHash;
    }

    public void setTipoUsuario(String tipoUsuario) {
        this.tipoUsuario = tipoUsuario;
    }

    public void setAtivo(Boolean ativo) {
        this.ativo = ativo;
    }

    public void setBloqueado(Boolean bloqueado) {
        this.bloqueado = bloqueado;
    }

    public void setTentativasLogin(Integer tentativasLogin) {
        this.tentativasLogin = tentativasLogin;
    }
}