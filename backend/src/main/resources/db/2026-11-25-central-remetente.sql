-- Central must be identifiable as the author of a financial referral.
-- Keep the existing allowed senders and continue rejecting unknown values.
ALTER TABLE nexora.nexo_ticket_mensagens DROP CONSTRAINT IF EXISTS nexo_ticket_mensagens_remetente_check;
ALTER TABLE nexora.nexo_ticket_mensagens ADD CONSTRAINT nexo_ticket_mensagens_remetente_check CHECK (remetente IN ('CLIENTE','FINANCEIRO','CENTRAL'));
