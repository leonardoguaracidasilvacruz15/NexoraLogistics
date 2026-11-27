
package com.nexora.backend.administrativo.candidatos;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "nexo_candidatos", schema = "nexora")
public class Candidato {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String nome;

    @Column(nullable = false, length = 150)
    private String email;

    @Column(length = 30)
    private String telefone;

    @Column(nullable = false, length = 120)
    private String vaga;

    @Column(name = "curriculo_arquivo", nullable = false)
    private String curriculoArquivo;

    @Column(nullable = false, length = 30)
    private String status;

    @Column(name = "entrevista_em")
    private LocalDateTime entrevistaEm;

    @Column(name = "criado_em", nullable = false)
    private LocalDateTime criadoEm;

    @Column(name = "atualizado_em", nullable = false)
    private LocalDateTime atualizadoEm;

    public Long getId() { return id; }
    public String getNome() { return nome; }
    public String getEmail() { return email; }
    public String getTelefone() { return telefone; }
    public String getVaga() { return vaga; }
    public String getCurriculoArquivo() { return curriculoArquivo; }
    public String getStatus() { return status; }
    public LocalDateTime getEntrevistaEm() { return entrevistaEm; }
    public LocalDateTime getCriadoEm() { return criadoEm; }
    public LocalDateTime getAtualizadoEm() { return atualizadoEm; }

    public void setNome(String valor) { this.nome = valor; }
    public void setEmail(String valor) { this.email = valor; }
    public void setTelefone(String valor) { this.telefone = valor; }
    public void setVaga(String valor) { this.vaga = valor; }
    public void setCurriculoArquivo(String valor) {
        this.curriculoArquivo = valor;
    }
    public void setStatus(String valor) { this.status = valor; }
    public void setEntrevistaEm(LocalDateTime valor) {
        this.entrevistaEm = valor;
    }
    public void setCriadoEm(LocalDateTime valor) {
        this.criadoEm = valor;
    }
    public void setAtualizadoEm(LocalDateTime valor) {
        this.atualizadoEm = valor;
    }
}
