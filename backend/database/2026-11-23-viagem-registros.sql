-- Migração aditiva: não altera nem apaga viagens ou posições existentes.
CREATE TABLE IF NOT EXISTS nexora.nexo_viagem_registros (
  servico_id bigint PRIMARY KEY REFERENCES nexora.nexo_motorista_servicos(id),
  versao bigint NOT NULL DEFAULT 0,
  origem_latitude double precision CHECK (origem_latitude BETWEEN -90 AND 90),
  origem_longitude double precision CHECK (origem_longitude BETWEEN -180 AND 180),
  destino_latitude double precision CHECK (destino_latitude BETWEEN -90 AND 90),
  destino_longitude double precision CHECK (destino_longitude BETWEEN -180 AND 180),
  chegada_origem timestamptz, saida_origem timestamptz,
  chegada_destino timestamptz, saida_destino timestamptz,
  CHECK (saida_origem IS NULL OR (chegada_origem IS NOT NULL AND saida_origem >= chegada_origem)),
  CHECK (chegada_destino IS NULL OR (saida_origem IS NOT NULL AND chegada_destino >= saida_origem)),
  CHECK (saida_destino IS NULL OR (chegada_destino IS NOT NULL AND saida_destino >= chegada_destino))
);
