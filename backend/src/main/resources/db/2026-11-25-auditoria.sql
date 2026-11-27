-- Audit identity survives deletion of a login. No business records are deleted here.
ALTER TABLE nexora.nexo_logs_auditoria ADD COLUMN IF NOT EXISTS usuario_nome varchar(150);
ALTER TABLE nexora.nexo_logs_auditoria ADD COLUMN IF NOT EXISTS setor varchar(30);
ALTER TABLE nexora.nexo_logs_auditoria ADD COLUMN IF NOT EXISTS origem_evento varchar(160);
CREATE UNIQUE INDEX IF NOT EXISTS ux_auditoria_origem_evento ON nexora.nexo_logs_auditoria(origem_evento);
DO $$ DECLARE fk record; BEGIN
  FOR fk IN SELECT conname FROM pg_constraint WHERE conrelid='nexora.nexo_logs_auditoria'::regclass AND contype='f' AND confrelid='nexora.nexo_usuarios_auth'::regclass
  LOOP EXECUTE format('ALTER TABLE nexora.nexo_logs_auditoria DROP CONSTRAINT %I',fk.conname); END LOOP;
END $$;
UPDATE nexora.nexo_logs_auditoria a SET usuario_nome=COALESCE(a.usuario_nome,u.nome),setor=COALESCE(a.setor,(SELECT min(s.nome_setor) FROM nexora.nexo_setores s WHERE s.usuario_id=u.id),u.tipo_usuario) FROM nexora.nexo_usuarios_auth u WHERE u.id=a.usuario_id AND (a.usuario_nome IS NULL OR a.setor IS NULL);
ALTER TABLE nexora.nexo_tickets_financeiros ADD COLUMN IF NOT EXISTS atendimento_id bigint REFERENCES nexora.nexo_atendimentos(id);
CREATE UNIQUE INDEX IF NOT EXISTS ux_ticket_atendimento ON nexora.nexo_tickets_financeiros(atendimento_id);

-- Reconstruct only events whose content, author and timestamp exist in source records.
INSERT INTO nexora.nexo_logs_auditoria(usuario_id,usuario_nome,setor,acao,entidade,registro_id,valor_novo,data_hora,origem_evento)
SELECT o.remetente_usuario_id,u.nome,o.remetente,'ENVIAR','OFICIO',o.id,jsonb_build_object('destinatario',o.destinatario,'assunto',o.assunto,'mensagem',o.descricao,'anexo',o.nome_arquivo)::text,o.data_envio,'LEGADO:OFICIO:'||o.id FROM nexora.nexo_oficios o LEFT JOIN nexora.nexo_usuarios_auth u ON u.id=o.remetente_usuario_id ON CONFLICT(origem_evento) DO NOTHING;
INSERT INTO nexora.nexo_logs_auditoria(usuario_id,usuario_nome,setor,acao,entidade,registro_id,valor_novo,data_hora,origem_evento)
SELECT e.autor_usuario_id,u.nome,COALESCE((SELECT min(s.nome_setor) FROM nexora.nexo_setores s WHERE s.usuario_id=u.id),u.tipo_usuario),e.acao,'ATENDIMENTO_EVENTO',e.id,jsonb_build_object('atendimentoId',e.atendimento_id,'mensagem',e.mensagem)::text,e.criado_em,'LEGADO:ATENDIMENTO_EVENTO:'||e.id FROM nexora.nexo_atendimento_eventos e LEFT JOIN nexora.nexo_usuarios_auth u ON u.id=e.autor_usuario_id ON CONFLICT(origem_evento) DO NOTHING;
INSERT INTO nexora.nexo_logs_auditoria(usuario_id,usuario_nome,setor,acao,entidade,registro_id,valor_novo,data_hora,origem_evento)
SELECT m.usuario_id,m.nome_remetente,m.remetente,'ENVIAR','TICKET_MENSAGEM',m.id,jsonb_build_object('ticketId',m.ticket_id,'mensagem',m.mensagem)::text,m.enviada_em,'LEGADO:TICKET_MENSAGEM:'||m.id FROM nexora.nexo_ticket_mensagens m ON CONFLICT(origem_evento) DO NOTHING;
INSERT INTO nexora.nexo_logs_auditoria(usuario_id,usuario_nome,setor,acao,entidade,registro_id,valor_novo,data_hora,origem_evento)
SELECT o.remetente_usuario_id,u.nome,o.setor_origem,'ENVIAR','COMUNICACAO_SETOR',o.id,jsonb_build_object('destinatario',o.setor_destino,'assunto',o.assunto,'mensagem',o.mensagem)::text,o.criado_em,'LEGADO:COMUNICACAO:'||o.id FROM nexora.nexo_comunicacoes_setores o LEFT JOIN nexora.nexo_usuarios_auth u ON u.id=o.remetente_usuario_id ON CONFLICT(origem_evento) DO NOTHING;
INSERT INTO nexora.nexo_logs_auditoria(usuario_id,usuario_nome,setor,acao,entidade,registro_id,valor_novo,data_hora,origem_evento)
SELECT COALESCE(u.id,0),COALESCE(u.nome,'Autor não identificado'),COALESCE((SELECT min(s.nome_setor) FROM nexora.nexo_setores s WHERE s.usuario_id=u.id),u.tipo_usuario,'SISTEMA'),'REGISTRAR','LANCAMENTO_FINANCEIRO',l.id,jsonb_build_object('tipo',l.tipo,'descricao',l.descricao,'valor',l.valor,'data',l.data,'origem',l.origem,'simulado',l.simulado,'contratacaoId',l.contratacao_id)::text,l.criado_em,'LEGADO:LANCAMENTO:'||l.id FROM nexora.nexo_lancamentos_financeiros l LEFT JOIN nexora.nexo_usuarios_auth u ON lower(u.email)=lower(l.criado_por) ON CONFLICT(origem_evento) DO NOTHING;
