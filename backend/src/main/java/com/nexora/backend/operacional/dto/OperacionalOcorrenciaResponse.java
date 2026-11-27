package com.nexora.backend.operacional.dto;

import com.nexora.backend.atendimento.Atendimento;
import java.time.LocalDateTime;
import java.util.List;

public record OperacionalOcorrenciaResponse(
    Long id,
    Long usuarioId,
    String tipo,
    String assunto,
    String descricao,
    String status,
    LocalDateTime criadoEm,
    LocalDateTime atualizadoEm,
    String protocolo,
    String motoristaNome,
    String cpf,
    String telefone,
    String veiculo,
    String placa,
    LocalDateTime dataHora,
    String localizacao,
    String rota,
    String carga,
    String descricaoMotorista,
    List<Historico> historico) {
  public record Historico(Long id, LocalDateTime dataHora, String atualizacao, String observacao) {}

  public static OperacionalOcorrenciaResponse from(Atendimento a) {
    return new OperacionalOcorrenciaResponse(
        a.getId(),
        a.getUsuarioId(),
        a.getTipo(),
        a.getAssunto(),
        a.getDescricao(),
        a.getStatus(),
        a.getCriadoEm(),
        a.getAtualizadoEm(),
        "OCO-" + a.getId(),
        "Não informado",
        null,
        null,
        null,
        null,
        a.getCriadoEm(),
        "Localização indisponível",
        null,
        null,
        a.getDescricao(),
        List.of());
  }
}
