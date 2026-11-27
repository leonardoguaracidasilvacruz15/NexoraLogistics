# NEXORA Logistics — guia do backend

Organização por funcionalidade, realizada em 18/11/2026.

O backend é uma aplicação Java/Spring Boot única, organizada em módulos. Os módulos se chamam dentro do mesmo processo e compartilham o PostgreSQL; não são microsserviços separados.

## Comece por este desenho

```mermaid
flowchart TD
    FRONT["Frontend Next.js"] --> HTTP["Requisição HTTP + JWT"]
    HTTP --> SEC["SecurityConfig + JwtAuthenticationFilter"]
    SEC --> CTRL["Controller: recebe e valida a entrada"]
    CTRL --> SERV["Service: aplica as regras do negócio"]
    SERV --> REPO["Repository: consulta e salva"]
    REPO --> DB[(PostgreSQL)]
    ENTITY["Entity: mapeia os campos da tabela"] -.-> REPO
    SERV --> DTO["DTO de resposta"]
    DTO --> FRONT
```

Leia um fluxo vertical inteiro: Controller → Service → Repository → Entity. Depois observe o DTO de entrada e o de saída. Não tente decorar todas as classes primeiro.

## Como as funcionalidades se conectam

```mermaid
flowchart TD
    AUTH["autenticacao: login, verificação e JWT"] --> CLI["cliente/cadastro"]
    AUTH --> MOT["motorista/cadastro"]
    CLI --> CON["contratacao: solicitação do transporte"]
    CON --> FIN["financeiro: aprovação, valor e pagamento"]
    FIN --> LAN["financeiro/lancamentos: receitas e saídas"]
    LAN --> PAINEL["financeiro/painel: resumo inicial"]
    FIN --> EST["financeiro/estornos: devolução fictícia"]
    EST --> LAN
    FIN --> TICK["financeiro/tickets: comunicação com Cliente"]
    FIN --> OS["motorista/servicos: OS e aceite"]
    MOT --> OS
    OS --> RAST["rastreamento: coordenadas e viagem atual"]
    CON -.-> ET["fluxoservico: integridade das etapas"]
    FIN -.-> ET
    OS -.-> ET
    CLI --> AT["atendimento: solicitações e mensagens à Central"]
    MOT --> AT
    AT --> CENTRAL["central: análise e encaminhamentos"]
    CENTRAL --> OPER["operacional: frota, ocorrências e reboques"]
    CENTRAL -.-> COM["compartilhado: ofícios, eventos e comunicação"]
    OPER -.-> COM
    FIN -.-> COM
    ADMIN["administrativo: gestão e auditoria"] -.-> COM
```

As setas mostram os principais fluxos e dependências conceituais. O cadastro de um Cliente ou Motorista, por si só, não cria contratação, serviço ou viagem. Há etapas e permissões próprias entre essas ações.

## Árvore principal

Raiz: `C:\Users\leosi\backend`

```text
backend/
├── pom.xml                       Dependências e build
├── mvnw / mvnw.cmd               Maven Wrapper
├── iniciar.ps1                   Inicialização existente
├── CONFIGURACAO.env.example      Referência de configuração
├── README-NEXORA.md              Entrada da documentação atual
├── database/                     SQLs existentes e registros de aplicação
├── docs/
│   ├── estudo/                   Guias, inventário e mapa de movimentos
│   ├── historico/                README anterior, logs e rascunho vazio
│   └── referencias/              Ajuda de referência do Spring
├── src/main/resources/
│   └── application.properties    Configuração da aplicação
├── src/main/java/com/nexora/backend/
│   ├── BackendApplication.java   Ponto de entrada
│   ├── config/                   Configuração do Spring Security
│   ├── autenticacao/
│   │   ├── controller/
│   │   ├── dto/
│   │   ├── model/
│   │   ├── repository/
│   │   ├── service/
│   │   └── seguranca/
│   ├── cliente/cadastro/
│   ├── motorista/
│   │   ├── cadastro/
│   │   └── servicos/
│   ├── contratacao/
│   ├── pedidos/
│   ├── financeiro/
│   │   ├── controller/           Operações gerais, clientes, motoristas, setores e ofícios
│   │   ├── dto/
│   │   ├── service/
│   │   ├── lancamentos/          Caixa e balanço
│   │   ├── estornos/             Solicitação e decisão de estorno
│   │   ├── tickets/              Conversas Financeiro–Cliente
│   │   └── painel/               Indicadores do início
│   ├── fluxoservico/             Etapas e assinaturas do fluxo
│   ├── rastreamento/             Localização e viagem atual
│   ├── atendimento/              Atendimento de Cliente e Motorista
│   ├── central/                  Ações da Central
│   ├── operacional/              Ações do Operacional
│   ├── administrativo/           Candidatos, colaboradores, auditoria e indicadores
│   ├── setores/                  Cadastro compartilhado dos setores
│   ├── compartilhado/
│   │   ├── atendimento/          Eventos de atendimento
│   │   ├── oficio/
│   │   ├── comunicacao/          Adaptador da API de comunicação existente
│   │   └── excecao/              Tratamento global de erros HTTP
│   └── infraestrutura/
│       ├── email/
│       └── armazenamento/
├── src/test/java/                Testes do backend
├── src/test/resources/           Configuração e SQL dos testes
├── target/                      Gerado pelo Maven; não é código-fonte
└── uploads/                     Arquivos da aplicação; não são classes Java
```

Nos módulos já organizados por camadas, mantive `controller`, `service` e `dto`. Nos módulos menores, classes da mesma funcionalidade continuam próximas. Não é necessário que toda pasta tenha o mesmo número de subpastas.

## Ordem recomendada de estudo

Todos os caminhos Java abaixo partem de `src/main/java/com/nexora/backend/`.

| Ordem | Arquivos/pastas | O que entender |
|---|---|---|
| 1 | `pom.xml`, `BackendApplication.java`, `src/main/resources/application.properties` | Como o projeto inicia, dependências e configuração. |
| 2 | `autenticacao/controller/UsuarioAuthController.java`, `VerificacaoController.java`, `autenticacao/service/JwtService.java`, `autenticacao/seguranca/JwtAuthenticationFilter.java`, `config/SecurityConfig.java` | Login, verificação, emissão do JWT e permissões. Login e verificação são etapas distintas. |
| 3 | `contratacao/ContratacaoController.java` → `ContratacaoService.java` → `ContratacaoRepository.java` → `Contratacao.java` | Primeiro fluxo vertical completo: Cliente solicita e consulta transporte. |
| 4 | `financeiro/controller/FinanceiroController.java` → `financeiro/service/FinanceiroService.java` | Aprovação, valor, liberação e confirmação de pagamento, liberação da OS. |
| 5 | `financeiro/lancamentos/`, `financeiro/painel/`, `financeiro/estornos/`, `financeiro/tickets/` | Como pagamento alimenta relatórios, como estorno é controlado e como as mensagens são persistidas. |
| 6 | `motorista/servicos/ServicosController.java`, `ServicosService.java`, `Servicos.java` | OS disponível, motorista responsável e aceite. |
| 7 | `rastreamento/RastreamentoController.java` → `RastreamentoService.java` → `RastreamentoRepository.java` → `Rastreamento.java` | Envio de posição, vínculo com viagem/serviço e consulta autorizada pelo Cliente. |
| 8 | `atendimento/` → `central/` → `operacional/`, depois `administrativo/` | Atendimento, encaminhamento, operação e gestão. |

Leia `fluxoservico/EtapaServicoService.java` junto das etapas 4 e 6: ele valida e consome etapas assinadas para controlar a sequência. Leia `compartilhado/excecao/GlobalExceptionHandler.java` para entender as respostas de erro.

## Exemplo de leitura: um pagamento

1. O frontend faz uma requisição com o token no cabeçalho `Authorization`.
2. O filtro valida o JWT; o SecurityConfig verifica a permissão da rota.
3. `contratacao/PagamentoSimuladoController.java` identifica o Cliente autenticado.
4. `financeiro/service/FinanceiroService.java` verifica propriedade, valor, estado e etapa do serviço.
5. Na transação, salva a contratação e a etapa de pagamento confirmado.
6. `financeiro/lancamentos/LancamentoFinanceiroService.java` registra a receita sem duplicação.
7. Balanço, Fluxo de Caixa e Painel passam a consultar essa movimentação.

## Exemplo de leitura: rastreamento

1. Comece pelas rotas de `RastreamentoController`.
2. Acompanhe no Service como o usuário autenticado é associado ao Motorista ou Cliente.
3. Observe a busca do serviço/viagem ativa e da contratação vinculada.
4. Veja como latitude/longitude são salvas por `RastreamentoRepository`.
5. Confira as respostas específicas do Cliente e do uso interno.
6. `LocalizacaoService` fornece um nome aproximado com faixas de coordenadas; ele não é um serviço de mapas completo.

`pedidos/` e `contratacao/` foram mantidos: são modelos e APIs existentes com vínculos entre si. Não foram fundidos nem removidos nesta organização.

## O que mudou fisicamente

- Classes genéricas antes espalhadas em `controller`, `model`, `repository`, `service` e `dto` foram agrupadas em `autenticacao`, conforme sua função.
- Email foi para `infraestrutura/email`; armazenamento foi para `infraestrutura/armazenamento`.
- Cadastros de Cliente e Motorista foram agrupados nas respectivas funcionalidades.
- `motoristaservicos` passou para `motorista/servicos`.
- `Setores` foi normalizado para `setores`.
- O pacote financeiro antes chamado `contabilidade` foi dividido em `lancamentos`, `estornos`, `tickets` e `painel`.
- Imports e referências qualificadas foram atualizados em todo o Java de produção e testes.
- Dois getters foram acrescentados em `Estorno` para permitir que Tickets valide os vínculos através da interface pública, depois da separação dos pacotes.
- Logs antigos, o README anterior e um arquivo Java vazio foram preservados em `docs/historico`.
- Não foi feita alteração no PostgreSQL nem nas URLs das APIs para reorganizar os arquivos.

O arquivo `MAPA-DE-MOVIMENTACOES.json` registra os caminhos anteriores e novos.

## Como estudar sem confundir arquivos gerados

Estude `src/main/java` e `src/main/resources`. Use `src/test/java` para ver exemplos de comportamento esperado. `target/classes` repete o resultado compilado do código e não deve ser editado.

Os documentos anteriores em `docs/ALTERACOES.md`, `docs/ENDPOINTS.md`, `docs/VALIDACAO.md` e em `docs/historico` descrevem entregas anteriores e podem mencionar os caminhos antigos. Este guia e o inventário em `docs/estudo` refletem a organização atual.

## Escopo preservado e pendências

Esta organização não implementa novas regras do negócio. Continua pendente adaptar a origem da solicitação de estorno para a Central; não foi alterada silenciosamente durante a movimentação de arquivos. Repasses a motoristas continuam sem regra de cálculo definida. A revisão funcional do rastreamento pode ser feita em uma próxima etapa.

Não foi realizada a auditoria completa de duplicidades inicialmente cogitada: o pedido foi ajustado para organização, testes e explicação da arquitetura.


## Validação concluída

- Compilação limpa com Maven: aprovada. O diretório target foi reconstruído para não carregar classes dos pacotes antigos.
- 70 testes do backend aprovados, incluindo autenticação, permissões, financeiro, Tickets e fluxo até rastreamento.
- 7 testes de leitura no PostgreSQL aprovados para os perfis e suas consultas.
- 2 testes adicionais de escrita sintética com rollback aprovados: pagamento/estorno e Tickets. Os registros de teste foram descartados ao final das transações.
- As anotações de rotas, entidades, colunas, permissões e transações foram comparadas antes e depois, sem alterações.
- 199 arquivos Java de produção mantidos. Um arquivo vazio foi preservado como rascunho fora de src/main/java.
- Nenhuma migração de banco foi criada ou aplicada para esta organização.

Essas verificações cobrem os cenários automatizados existentes; não constituem uma garantia de ausência de todos os defeitos possíveis. Não foi executada uma navegação visual completa de todas as telas nesta etapa.
