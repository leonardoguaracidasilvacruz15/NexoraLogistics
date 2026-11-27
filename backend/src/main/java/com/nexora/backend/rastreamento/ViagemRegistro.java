package com.nexora.backend.rastreamento;
import jakarta.persistence.*;
import java.time.OffsetDateTime;
@Entity
@Table(name="nexo_viagem_registros",schema="nexora")
public class ViagemRegistro {
  @Id @Column(name="servico_id") Long servicoId;
  @Version Long versao;
  @Column(name="origem_latitude") Double origemLatitude;
  @Column(name="origem_longitude") Double origemLongitude;
  @Column(name="destino_latitude") Double destinoLatitude;
  @Column(name="destino_longitude") Double destinoLongitude;
  @Column(name="chegada_origem") OffsetDateTime chegadaOrigem;
  @Column(name="saida_origem") OffsetDateTime saidaOrigem;
  @Column(name="chegada_destino") OffsetDateTime chegadaDestino;
  @Column(name="saida_destino") OffsetDateTime saidaDestino;
}
