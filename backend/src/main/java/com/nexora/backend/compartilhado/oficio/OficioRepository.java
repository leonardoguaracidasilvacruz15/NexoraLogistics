package com.nexora.backend.compartilhado.oficio;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OficioRepository extends JpaRepository<Oficio, Long> {
  List<Oficio> findByRemetenteOrderByDataEnvioDescIdDesc(String setor);

  List<Oficio> findByDestinatarioOrderByDataEnvioDescIdDesc(String setor);
}
