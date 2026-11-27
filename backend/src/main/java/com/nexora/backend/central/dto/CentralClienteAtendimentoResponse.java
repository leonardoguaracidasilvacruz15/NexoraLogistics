package com.nexora.backend.central.dto;

import java.time.LocalDateTime;

public record CentralClienteAtendimentoResponse(
    Long id,
    Long clienteId,
    String clienteNome,
    String clienteCpf,
    String clienteTelefone,
    String clienteEmail,
    String assunto,
    String tipo,
    String descricao,
    String respostaCentral,
    String status,
    LocalDateTime criadoEm, Long ticketFinanceiroId) {}
