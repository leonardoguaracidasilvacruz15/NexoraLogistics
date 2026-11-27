
package com.nexora.backend.administrativo.auditoria;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "nexo_logs_auditoria", schema = "nexora")
public class Auditoria {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "usuario_id", nullable = false)
    private Long usuarioId;

    @Column(name = "acao", nullable = false)
    private String acao;

    @Column(name = "entidade", nullable = false)
    private String entidade;

    @Column(name = "registro_id")
    private Long registroId;

    @Column(name = "valor_anterior", columnDefinition = "TEXT")
    private String valorAnterior;

    @Column(name = "valor_novo", columnDefinition = "TEXT")
    private String valorNovo;

    @Column(name = "data_hora", nullable = false)
    private LocalDateTime dataHora;

    @Column(name="usuario_nome") private String usuarioNome;
    @Column(name="setor") private String setor;

    public Auditoria() {
    }

    public Auditoria(
            Long usuarioId,
            String acao,
            String entidade,
            Long registroId,
            String valorAnterior,
            String valorNovo
    ) {
        this.usuarioId = usuarioId;
        this.acao = acao;
        this.entidade = entidade;
        this.registroId = registroId;
        this.valorAnterior = valorAnterior;
        this.valorNovo = valorNovo;
        this.dataHora = LocalDateTime.now();
    }

    @PrePersist
    public void prePersist() {
        if (dataHora == null) {
            dataHora = LocalDateTime.now();
        }
    }

    public Long getId() {
        return id;
    }

    public Long getUsuarioId() {
        return usuarioId;
    }

    public String getAcao() {
        return acao;
    }

    public String getEntidade() {
        return entidade;
    }

    public Long getRegistroId() {
        return registroId;
    }

    public String getValorAnterior() {
        return valorAnterior;
    }

    public String getValorNovo() {
        return valorNovo;
    }

    public LocalDateTime getDataHora() {
        return dataHora;
    }
}
