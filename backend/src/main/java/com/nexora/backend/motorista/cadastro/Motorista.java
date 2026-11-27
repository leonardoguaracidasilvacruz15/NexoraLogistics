package com.nexora.backend.motorista.cadastro;

import jakarta.persistence.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "nexo_motoristas", schema = "nexora")
public class Motorista {
    @Column(name="habilitado_reboque",nullable=false)
    private Boolean habilitadoReboque=false;
    public Boolean getHabilitadoReboque(){return habilitadoReboque;}
    public void setHabilitadoReboque(Boolean valor){this.habilitadoReboque=valor;}


    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "usuario_id")
    private Long usuarioId;

    private String cpf;

    private String cnh;

    @Column(name = "categoria_cnh")
    private String categoriaCnh;

    private String telefone;

    private String status;

    @Column(name = "data_nascimento")
    private LocalDate dataNascimento;

    private String cep;

    private String logradouro;

    private String numero;

    private String complemento;

    private String bairro;

    private String cidade;

    private String uf;

    @Column(name = "validade_cnh")
    private LocalDate validadeCnh;

    @Column(name = "cnh_frente_url")
    private String cnhFrenteUrl;

    @Column(name = "cnh_verso_url")
    private String cnhVersoUrl;

    @Column(name = "curriculo_url")
    private String curriculoUrl;

    @Column(name = "documento_frente_url")
    private String documentoFrenteUrl;

    @Column(name = "documento_verso_url")
    private String documentoVersoUrl;

    @Column(name = "foto_perfil_url")
    private String fotoPerfilUrl;

    @Column(name = "criado_em")
    private LocalDateTime criadoEm;

    @Column(name = "atualizado_em")
    private LocalDateTime atualizadoEm;


    public Long getId() {
        return id;
    }

    public Long getUsuarioId() {
        return usuarioId;
    }

    public String getCpf() {
        return cpf;
    }

    public String getCnh() {
        return cnh;
    }

    public String getCategoriaCnh() {
        return categoriaCnh;
    }

    public String getTelefone() {
        return telefone;
    }

    public String getStatus() {
        return status;
    }

    public LocalDate getDataNascimento() {
        return dataNascimento;
    }

    public String getCep() {
        return cep;
    }

    public String getLogradouro() {
        return logradouro;
    }

    public String getNumero() {
        return numero;
    }

    public String getComplemento() {
        return complemento;
    }

    public String getBairro() {
        return bairro;
    }

    public String getCidade() {
        return cidade;
    }

    public String getUf() {
        return uf;
    }

    public LocalDate getValidadeCnh() {
        return validadeCnh;
    }

    public String getCnhFrenteUrl() {
        return cnhFrenteUrl;
    }

    public String getCnhVersoUrl() {
        return cnhVersoUrl;
    }

    public String getCurriculoUrl() {
        return curriculoUrl;
    }

    public String getDocumentoFrenteUrl() {
        return documentoFrenteUrl;
    }

    public String getDocumentoVersoUrl() {
        return documentoVersoUrl;
    }

    public String getFotoPerfilUrl() {
        return fotoPerfilUrl;
    }

    public LocalDateTime getCriadoEm() {
        return criadoEm;
    }

    public LocalDateTime getAtualizadoEm() {
        return atualizadoEm;
    }


    public void setUsuarioId(Long usuarioId) {
        this.usuarioId = usuarioId;
    }

    public void setCpf(String cpf) {
        this.cpf = cpf;
    }

    public void setCnh(String cnh) {
        this.cnh = cnh;
    }

    public void setCategoriaCnh(String categoriaCnh) {
        this.categoriaCnh = categoriaCnh;
    }

    public void setTelefone(String telefone) {
        this.telefone = telefone;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public void setDataNascimento(LocalDate dataNascimento) {
        this.dataNascimento = dataNascimento;
    }

    public void setCep(String cep) {
        this.cep = cep;
    }

    public void setLogradouro(String logradouro) {
        this.logradouro = logradouro;
    }

    public void setNumero(String numero) {
        this.numero = numero;
    }

    public void setComplemento(String complemento) {
        this.complemento = complemento;
    }

    public void setBairro(String bairro) {
        this.bairro = bairro;
    }

    public void setCidade(String cidade) {
        this.cidade = cidade;
    }

    public void setUf(String uf) {
        this.uf = uf;
    }

    public void setValidadeCnh(LocalDate validadeCnh) {
        this.validadeCnh = validadeCnh;
    }

    public void setCnhFrenteUrl(String cnhFrenteUrl) {
        this.cnhFrenteUrl = cnhFrenteUrl;
    }

    public void setCnhVersoUrl(String cnhVersoUrl) {
        this.cnhVersoUrl = cnhVersoUrl;
    }

    public void setCurriculoUrl(String curriculoUrl) {
        this.curriculoUrl = curriculoUrl;
    }

    public void setDocumentoFrenteUrl(String documentoFrenteUrl) {
        this.documentoFrenteUrl = documentoFrenteUrl;
    }

    public void setDocumentoVersoUrl(String documentoVersoUrl) {
        this.documentoVersoUrl = documentoVersoUrl;
    }

    public void setFotoPerfilUrl(String fotoPerfilUrl) {
        this.fotoPerfilUrl = fotoPerfilUrl;
    }

    public void setCriadoEm(LocalDateTime criadoEm) {
        this.criadoEm = criadoEm;
    }

    public void setAtualizadoEm(LocalDateTime atualizadoEm) {
        this.atualizadoEm = atualizadoEm;
    }
}