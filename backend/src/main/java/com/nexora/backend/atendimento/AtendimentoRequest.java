package com.nexora.backend.atendimento;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;


public class AtendimentoRequest {


    // ============================================================
    // TIPO
    // ============================================================

    @NotBlank
    private String tipo;


    // ============================================================
    // ASSUNTO
    // ============================================================

    @NotBlank
    @Size(max = 100)
    private String assunto;


    // ============================================================
    // DESCRIÇÃO
    // ============================================================

    @NotBlank
    @Size(max = 500)
    private String descricao;


    // ============================================================
    // CONSTRUTOR VAZIO
    // ============================================================
    // Necessário para o @ModelAttribute preencher os campos.
    // ============================================================

    public AtendimentoRequest() {
    }


    // ============================================================
    // GET TIPO
    // ============================================================

    public String getTipo() {

        return tipo;
    }


    // ============================================================
    // SET TIPO
    // ============================================================

    public void setTipo(
            String tipo
    ) {

        this.tipo =
                tipo;
    }


    // ============================================================
    // GET ASSUNTO
    // ============================================================

    public String getAssunto() {

        return assunto;
    }


    // ============================================================
    // SET ASSUNTO
    // ============================================================

    public void setAssunto(
            String assunto
    ) {

        this.assunto =
                assunto;
    }


    // ============================================================
    // GET DESCRIÇÃO
    // ============================================================

    public String getDescricao() {

        return descricao;
    }


    // ============================================================
    // SET DESCRIÇÃO
    // ============================================================

    public void setDescricao(
            String descricao
    ) {

        this.descricao =
                descricao;
    }
}