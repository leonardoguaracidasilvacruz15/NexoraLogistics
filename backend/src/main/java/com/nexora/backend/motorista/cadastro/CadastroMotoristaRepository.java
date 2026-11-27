package com.nexora.backend.motorista.cadastro;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CadastroMotoristaRepository extends JpaRepository<Motorista, Long> {

    Optional<Motorista> findByCpf(String cpf);

    boolean existsByCpf(String cpf);

    Optional<Motorista> findByCnh(String cnh);

    boolean existsByCnh(String cnh);

    Optional<Motorista> findByUsuarioId(Long usuarioId);
    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    @org.springframework.data.jpa.repository.Query("select m from Motorista m where m.id=:id")
    Optional<Motorista> bloquear(@org.springframework.data.repository.query.Param("id") Long id);
}
