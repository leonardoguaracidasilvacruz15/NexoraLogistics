package com.nexora.backend.fluxoservico;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface EtapaServicoRepository
        extends JpaRepository<EtapaServico, Long> {

    Optional<EtapaServico>
    findByContratacaoIdAndEtapaAndStatus(
            Long contratacaoId,
            String etapa,
            String status
    );
}