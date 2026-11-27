# Validação da entrega — 14/11/2026

- Maven package: BUILD SUCCESS na cópia de entrega, usando Java 21.
- Testes: 46 executados, 0 falhas, 0 erros, 0 ignorados.
- Perfil test: H2 em memória, com fixture de colunas e restrições conferidas no PostgreSQL.
- PostgreSQL real: metadados de 19 tabelas e suas restrições consultados somente em leitura.
- Executável da entrega: iniciou conectado ao PostgreSQL real com default_transaction_read_only=on em todas as conexões Hikari. Nenhuma migração ou alteração de dados executada.
- GET /api/perfil sem token: HTTP 401.
- Processo de verificação encerrado após o teste; não ficou servidor de diagnóstico intencionalmente ativo.
- Todos os 137 arquivos Java originais preservados, alguns movidos. Total atual: 183 arquivos Java, incluindo testes e um arquivo originalmente vazio.

Ainda depende de autorização expressa: aplicar database/pendente-aprovacao/001-central-aditivo.sql para criar as duas tabelas novas e ampliar as duas restrições de atendimentos. Respostas/históricos, ofícios e novos tipos/status não estão liberados no PostgreSQL enquanto esse SQL não for autorizado e aplicado.

H2 e teste de inicialização não equivalem a validar todas as telas com seus dados reais. Envio real pela Brevo e operação ponta a ponta das funções novas permanecem pendentes do SQL autorizado e da configuração do ambiente.