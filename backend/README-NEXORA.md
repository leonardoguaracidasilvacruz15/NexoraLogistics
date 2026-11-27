# NEXORA Logistics — backend

Java 21 e Spring Boot, organizado por funcionalidade em uma única aplicação com PostgreSQL.

## Comece a estudar aqui

- [Guia, desenho da arquitetura e ordem de estudo](docs/estudo/COMECE-AQUI.md)
- [Inventário de todos os arquivos Java](docs/estudo/INVENTARIO-JAVA.md)
- [Mapa de caminhos antigos e novos](docs/estudo/MAPA-DE-MOVIMENTACOES.json)

O código de produção está em `src/main/java/com/nexora/backend/`; a configuração em `src/main/resources/` e os testes em `src/test/`. target é gerado pelo Maven.

## Módulos

autenticacao, cliente/cadastro, motorista/cadastro, motorista/servicos, contratacao, pedidos, financeiro, fluxoservico, rastreamento, atendimento, central, operacional, administrativo, setores, compartilhado e infraestrutura.

Dentro de financeiro, lançamentos, estornos, Tickets e painel possuem pacotes próprios. Controllers/Services/DTOs gerais continuam nas respectivas subpastas do Financeiro.

## Executar

Use as variáveis existentes, com referência em CONFIGURACAO.env.example. Não é necessário recriar o banco por causa da reorganização.

No PowerShell, dentro da pasta do backend:

~~~powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\iniciar.ps1
~~~

O iniciador verifica a porta 8080 antes de executar. Se o Nexora já estiver rodando, apenas informa isso e encerra sem abrir outra instância. Se outro programa ocupar a porta, informa o conflito sem encerrar o programa. Use este iniciador para evitar tentativas duplicadas; o comando Maven direto não faz essa verificação.

## Testar

~~~powershell
.\mvnw.cmd clean test
~~~

Os testes normais usam H2, sem alterar o PostgreSQL. Os testes de PostgreSQL são opt-in por variáveis de ambiente: NEXORA_POSTGRES_SMOKE para consultas de leitura, NEXORA_FINANCEIRO_POSTGRES_TEST para o teste sintético com rollback de pagamento/estorno, e NEXORA_TICKETS_POSTGRES_TEST para o teste sintético com rollback de Tickets.

Na organização de 18/11/2026 passaram 70 testes normais e 9 verificações adicionais no PostgreSQL.

## Banco e documentos anteriores

Os SQLs continuam em database, com seus registros de aplicação. Não foi criada nem executada migração nesta organização. O nome histórico da pasta pendente-aprovacao não substitui os registros em database/aplicacoes sobre uma aplicação anterior.

O README anterior, logs antigos e um rascunho Java vazio foram preservados em docs/historico. Documentos anteriores podem citar os caminhos antigos; use o mapa de movimentos para localizá-los.

## Pendências funcionais preservadas

A origem da solicitação de estorno ainda precisa ser adaptada para a Central, e a regra de repasses a motoristas ainda precisa ser definida. Esta entrega reorganiza e testa o código existente; não muda essas regras.



## Revisao de 23/11/2026

- Relatorio e prioridades: docs/analise/RELATORIO-2026-11-23.txt
- Mapa de responsabilidades: docs/analise/MAPA-2026-11-23.txt
- Inventario atualizado: docs/analise/INVENTARIO-2026-11-23.json

O arquivo CONFIGURACAO.env.example e uma referencia; nao e carregado automaticamente.
O backend aceita NEXORA_JWT_SECRET e NEXORA_BREVO_API_KEY, com compatibilidade para
JWT_SECRET e BREVO_API_KEY. Os nomes NEXORA_ tem prioridade quando ambos existem.
NEXORA_DB_URL, NEXORA_DB_USER e NEXORA_CORS_ALLOWED_ORIGINS permitem configurar
o banco e o frontend sem editar o codigo. A origem local padrao continua sendo
http://localhost:3000. Separe multiplas origens por virgula.

Antes de uso em producao, consulte as pendencias do relatorio, especialmente
o segredo do fluxo interno, pagamentos simulados e tratamento de uploads.
