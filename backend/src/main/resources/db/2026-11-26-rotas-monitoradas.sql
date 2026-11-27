CREATE TABLE IF NOT EXISTS nexora.nexo_rotas_monitoradas (
 id varchar(80) PRIMARY KEY,pontos_json text,latitude double precision,longitude double precision,velocidade double precision,precisao_metros double precision,
 atualizado_em timestamp,avaliado_em timestamp,distancia_rota_metros double precision,fora_rota boolean NOT NULL DEFAULT false,leituras_fora integer NOT NULL DEFAULT 0,episodio integer NOT NULL DEFAULT 0,
 CHECK(latitude IS NULL OR latitude BETWEEN -90 AND 90),CHECK(longitude IS NULL OR longitude BETWEEN -180 AND 180),CHECK(precisao_metros IS NULL OR precisao_metros>=0)
);
