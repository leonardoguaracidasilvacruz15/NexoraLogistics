-- NEXORA: alteração aditiva. Não altera status, JWT, rastreamento ou dados existentes.
BEGIN;
ALTER TABLE nexora.nexo_contratar ADD COLUMN IF NOT EXISTS valor NUMERIC(14,2);
ALTER TABLE nexora.nexo_contratar ADD COLUMN IF NOT EXISTS pagamento_confirmado_em TIMESTAMP;
ALTER TABLE nexora.nexo_contratar ADD COLUMN IF NOT EXISTS pagamento_simulado BOOLEAN;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_contratacao_valor_positivo'
      AND conrelid = 'nexora.nexo_contratar'::regclass) THEN
    ALTER TABLE nexora.nexo_contratar ADD CONSTRAINT chk_contratacao_valor_positivo
      CHECK (valor IS NULL OR valor > 0);
  END IF;
END $$;
COMMIT;
