package com.nexora.backend.motorista.cadastro;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public class CadastroMotoristaRequest {

    @NotBlank(message = "Nome é obrigatório")
    private String nome;

    @NotBlank(message = "CPF é obrigatório")
    private String cpf;

    @NotNull(message = "Data de nascimento é obrigatória")
    private LocalDate dataNascimento;

    @NotBlank(message = "Telefone é obrigatório")
    private String telefone;

    @NotBlank(message = "E-mail é obrigatório")
    @Email(message = "E-mail inválido")
    private String email;

    @NotBlank(message = "CNH é obrigatória")
    private String cnh;

    @NotBlank(message = "Categoria da CNH é obrigatória")
    private String categoriaCnh;

    @NotNull(message = "Validade da CNH é obrigatória")
    private LocalDate validadeCnh;

    @NotBlank(message = "CEP é obrigatório")
    private String cep;

    @NotBlank(message = "Logradouro é obrigatório")
    private String logradouro;

    @NotBlank(message = "Número é obrigatório")
    private String numero;

    private String complemento;

    @NotBlank(message = "Bairro é obrigatório")
    private String bairro;

    @NotBlank(message = "Cidade é obrigatória")
    private String cidade;

    @NotBlank(message = "UF é obrigatória")
    @Size(min = 2, max = 2, message = "UF deve possuir 2 caracteres")
    private String uf;

    private String cnhFrenteUrl;

    private String cnhVersoUrl;

    private String curriculoUrl;

    private String documentoFrenteUrl;

    private String documentoVersoUrl;

    private String fotoPerfilUrl;

    @NotBlank(message = "Senha é obrigatória")
    private String senha;

    @NotBlank(message = "Confirmação de senha é obrigatória")
    private String confirmarSenha;


    public String getNome() {
        return nome;
    }

    public String getCpf() {
        return cpf;
    }

    public LocalDate getDataNascimento() {
        return dataNascimento;
    }

    public String getTelefone() {
        return telefone;
    }

    public String getEmail() {
        return email;
    }

    public String getCnh() {
        return cnh;
    }

    public String getCategoriaCnh() {
        return categoriaCnh;
    }

    public LocalDate getValidadeCnh() {
        return validadeCnh;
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

    public String getSenha() {
        return senha;
    }

    public String getConfirmarSenha() {
        return confirmarSenha;
    }
}