# Integração dos perfis — 14/11/2026

Os seis painéis principais foram restaurados a partir do backup original, mantendo estrutura visual, imagens e classes. A sobreposição de texto do banner da Central foi removida. Não houve exclusão de arquivos originais.

## Conexões verificadas

| Perfil | API consultada |
|---|---|
| Cliente | Contratações, pedidos, atendimento e identificação |
| Motorista | Serviços disponíveis/aceitos, viagens, atendimento e identificação |
| Central | Atendimentos de clientes/motoristas, ocorrências, ofícios enviados/recebidos e setor |
| Financeiro | Clientes, motoristas, contratações, ofícios enviados/recebidos e setor |
| Operacional | Motoristas, serviços, monitoramento, reboques, ocorrências, ofícios e setor |
| Administrador | Candidatos, colaboradores, setores, auditoria, indicadores, ofícios e identificação |

As rotas passam pela API Spring Boot; nenhuma credencial do PostgreSQL é enviada ao frontend. Endereços de API normalizados para não duplicar /api; JWT, PIN e restrições por perfil preservados. Resumos do motorista e tabelas da Central/Operacional/Financeiro usam registros reais; valores e séries sem API são informados como indisponíveis. Navegação dos cards e atalhos dos painéis conectada às páginas existentes.

## Banco

SQL 001-central-aditivo aplicado com autorização expressa. Backup prévio e comparação das 19 tabelas originais confirmaram preservação dos registros. Histórico de atendimento e ofícios agora possuem tabelas. Consulte database/aplicacoes/001-central-aditivo-2026-11-14.md no backend.

## Validação

- Frontend: 19 testes passando; ESLint sem erros/avisos; TypeScript e next build aprovados.
- Backend: mvn package aprovado; 50 testes passando em H2.
- PostgreSQL real: 7 testes opt-in aprovados, com todas as conexões somente leitura, cobrindo consultas dos seis perfis, JWT, setor, autorização e CORS. Código: src/test/java/com/nexora/backend/NexoraPostgresReadOnlyIT.java. Tokens de teste ficam apenas em memória. Esses testes não substituem login manual com senha/PIN/código.
- 48 páginas e navegação interna auditadas sem links estáticos quebrados. Todos os arquivos src originais permanecem no projeto.
- Respostas locais verificadas: frontend /login HTTP 200; backend /api/perfil sem token HTTP 401, conforme esperado.

## Limites conhecidos

Estornos, Fluxo de Caixa, Balanço Patrimonial e Tickets não possuem APIs/regras persistidas implementadas no backend. Não estão concluídos. Indicadores monetários, comparação mensal e previsão sem fonte real não são simulados. Não foram criados lançamentos, pagamentos, usuários, atendimentos, ofícios ou posições GPS no banco real durante a validação. Login completo com PIN/código e fluxos de escrita no navegador ainda requerem conferência com o usuário.

## Arquivos alterados nesta etapa

- src/Componentes/PerfilAdmin/ColaboradorAdmin/colaboradoradmin.tsx
- src/Componentes/PerfilAdmin/perfilsetoradmin.tsx
- src/Componentes/PerfilCliente/perfilcliente.tsx
- src/Componentes/PerfilMotorista/minhasViagens/viagem.tsx
- src/Componentes/PerfilMotorista/perfilmotorista.tsx
- src/Componentes/PerfilMotorista/servicos/servicos.tsx
- src/Componentes/PerfilSetorCen/CentralReboque/centralreboque.tsx
- src/Componentes/PerfilSetorCen/perfilsetorcen.tsx
- src/Componentes/PerfilSetorFin/Clientes/clientes.tsx
- src/Componentes/PerfilSetorFin/Motorista/motorista.tsx
- src/Componentes/PerfilSetorFin/perfilsetorfin.tsx
- src/Componentes/PerfilSetorFinOper/OcorrenciasOperacional/OcorrenciasOperacional.tsx
- src/Componentes/PerfilSetorFinOper/perfilsetoroper.tsx
- src/Componentes/PerfilSetorFinOper/ReboquesOperacional/ReboquesOperacional.tsx

## Novos arquivos nesta etapa

- src/lib/useRelogio.ts
- Backend: src/test/java/com/nexora/backend/NexoraPostgresReadOnlyIT.java
- Backend: database/aplicacoes/001-central-aditivo-2026-11-14.md
