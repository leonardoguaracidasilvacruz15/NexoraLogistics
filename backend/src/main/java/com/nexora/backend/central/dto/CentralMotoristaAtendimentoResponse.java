package com.nexora.backend.central.dto;

import java.time.LocalDateTime;

public record CentralMotoristaAtendimentoResponse(
    Long id,
    Long motoristaId,
    String motoristaNome,
    String motoristaCpf,
    String motoristaTelefone,
    String motoristaEmail,
    String assunto,
    String tipo,
    String descricao,
    String respostaCentral,
    String status,
    LocalDateTime criadoEm) {}
