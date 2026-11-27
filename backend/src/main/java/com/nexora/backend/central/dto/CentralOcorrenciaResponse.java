package com.nexora.backend.central.dto;

import java.time.LocalDateTime;
import java.util.List;

public record CentralOcorrenciaResponse(
    Long id,
    String protocolo,
    String motoristaNome,
    String cpf,
    String telefone,
    String veiculo,
    String placa,
    String tipo,
    LocalDateTime dataHora,
    String localizacao,
    String rota,
    String carga,
    String descricaoMotorista,
    String status,
    boolean encaminhadaOperacional,
    List<Historico> historico) {
  public record Historico(Long id, LocalDateTime dataHora, String atualizacao, String observacao) {}
}
