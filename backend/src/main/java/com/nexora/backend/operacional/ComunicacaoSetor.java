
package com.nexora.backend.operacional;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(
        name = "nexo_comunicacoes_setores",
        schema = "nexora"
)
public class ComunicacaoSetor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "remetente_usuario_id", nullable = false)
    private Long remetenteUsuarioId;

    @Column(name = "setor_origem", nullable = false, length = 30)
    private String setorOrigem;

    @Column(name = "setor_destino", nullable = false, length = 30)
    private String setorDestino;

    @Column(nullable = false, length = 120)
    private String assunto;

    @Column(nullable = false, length = 2000)
    private String mensagem;

    @Column(name = "criado_em", nullable = false)
    private LocalDateTime criadoEm;

    public Long getId() {
        return id;
    }

    public Long getRemetenteUsuarioId() {
        return remetenteUsuarioId;
    }

    public void setRemetenteUsuarioId(Long id) {
        this.remetenteUsuarioId = id;
    }

    public String getSetorOrigem() {
        return setorOrigem;
    }

    public void setSetorOrigem(String setorOrigem) {
        this.setorOrigem = setorOrigem;
    }

    public String getSetorDestino() {
        return setorDestino;
    }

    public void setSetorDestino(String setorDestino) {
        this.setorDestino = setorDestino;
    }

    public String getAssunto() {
        return assunto;
    }

    public void setAssunto(String assunto) {
        this.assunto = assunto;
    }

    public String getMensagem() {
        return mensagem;
    }

    public void setMensagem(String mensagem) {
        this.mensagem = mensagem;
    }

    public LocalDateTime getCriadoEm() {
        return criadoEm;
    }

    public void setCriadoEm(LocalDateTime criadoEm) {
        this.criadoEm = criadoEm;
    }
}
