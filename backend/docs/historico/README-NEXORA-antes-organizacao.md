# NEXORA Logistics — backend

Implementação em Java 21 e Spring Boot. Os perfis Financeiro, Central e Operacional têm Controllers, Services e DTOs separados; entidades e Repositories dos mesmos registros continuam compartilhados.

## Estado da entrega

- Compilação e 46 testes aprovados com H2 em memória, perfil test, sem escrita no PostgreSQL existente.
- O executável iniciou conectado ao PostgreSQL com todas as conexões em somente leitura; GET /api/perfil sem token retornou HTTP 401. O schema PostgreSQL real foi consultado exclusivamente em leitura: 19 tabelas, colunas e restrições conferidas. Nenhuma linha de dados pessoais foi extraída.
- O SQL em database/pendente-aprovacao/001-central-aditivo.sql NÃO foi executado. Ele cria duas tabelas novas para respostas/histórico de atendimento e ofícios e amplia duas restrições de atendimentos para os tipos/status usados nas telas, preservando todos os valores anteriormente aceitos. Essas funcionalidades exigem a revisão e autorização desse SQL antes de uso no PostgreSQL.
- Não houve alteração de dados, exclusão de arquivos ou execução de migrações no PostgreSQL.
- Testes em H2 não substituem testes de integração com o schema PostgreSQL real, suas constraints e dados.

## O que foi implementado

- Organização de Financeiro e Operacional em controller, service e dto, com imports atualizados.
- DTO de contratação próprio do Financeiro, conservando o formato da resposta existente.
- Central: consultas e respostas a atendimentos de clientes e motoristas, com separação de perfil e exclusão de ocorrências da aba de mensagens comuns do motorista.
- Central: ocorrências, histórico persistente, atualização de status, resposta ao motorista e encaminhamentos a reboque e Operacional.
- Encaminhamento ao Operacional cria um atendimento operacional com referência ao atendimento original e aviso ao setor; a resposta operacional também chega ao histórico do atendimento original.
- Ofícios de Central, Financeiro, Operacional e Administrativo, com anexo de até 10 MB, consulta por setor e marcação de visualização pelo destinatário.
- Comunicação com Services e DTOs explícitos por setor. A rota antiga /api/setor/comunicacoes foi mantida como adaptador de compatibilidade.
- Operacional: rotas de resposta, alteração de status e encaminhamento de ocorrência, além do histórico de serviços do reboque e campos esperados pela tela da frota.
- Histórico de reboque usa vínculos atuais e novos registros de auditoria; vínculos antigos que já foram removidos e nunca auditados não podem ser reconstruídos.
- Rastreamento interno restrito a Central, Operacional e ADM. Cliente e motorista continuam com rotas específicas e validação de vínculo.
- Status EM_VIAGEM sincronizado entre serviço e contratação na atualização de posição.
- Assinaturas de novas etapas usam precisão de microssegundos, compatível com o timestamp do PostgreSQL; a chave atual foi preservada. Assinaturas antigas com precisão incompatível não são regravadas automaticamente.
- Indicadores corrigidos para usar valores de pedidos vinculados às contratações, pois nexo_contratar não possui coluna valor. O campo JSON valorTotalContratacoes foi preservado e não representa faturamento recebido.
- Identificação do setor real com normalização de espaços/maiúsculas e rejeição de vínculos ausentes ou múltiplos. JWT e PIN preservados.
- Login valida os campos e informa o setor real, mas só a verificação completa emite JWT.
- Tratamento HTTP para validação, conflitos de negócio, anexos e permissões.
- Perfil autenticado disponível em GET /api/perfil, sem expor senha, PIN ou código.

## Executar os testes

Requer JDK 21, conexão para baixar dependências na primeira execução e Maven Wrapper:

    .\mvnw.cmd test

O perfil test só é ativado pelas classes de teste. Ele cria e descarta tabelas exclusivamente em memória. Nunca ative esse perfil contra o banco real.

## Configurar a cópia de entrega

As senhas e chaves do application.properties local NÃO estão nesta cópia. Configure as variáveis abaixo no ambiente que executará o Java:

- NEXORA_DB_URL: por exemplo jdbc:postgresql://localhost:5432/nexora
- NEXORA_DB_USER: usuário existente do PostgreSQL
- NEXORA_DB_PASSWORD: senha desse usuário
- NEXORA_JWT_SECRET: manter a chave atual para preservar tokens existentes; mínimo de 32 bytes para HMAC
- NEXORA_FLUXO_SECRET: manter a chave atual; alterá-la invalida as assinaturas das etapas existentes
- NEXORA_BREVO_API_KEY: chave real de envio
- NEXORA_BREVO_SENDER_EMAIL: remetente autorizado na Brevo
- NEXORA_BREVO_SENDER_NAME: opcional, padrão NEXORA Logistics

Consulte CONFIGURACAO.env.example como lista de variáveis, sem valores reais. Spring Boot não carrega esse arquivo automaticamente.

As variáveis existentes JWT_SECRET e BREVO_API_KEY também são aceitas como alternativas a NEXORA_JWT_SECRET e NEXORA_BREVO_API_KEY. Não altere os valores atuais das chaves. A configuração local original foi preservada; a cópia de entrega padroniza a configuração por ambiente. Nenhuma credencial foi gerada ou trocada.

## Iniciar

Após configurar as variáveis e validar o PostgreSQL/schema:

    .\iniciar.ps1

Ou compile e inicie pelo Wrapper:

    .\mvnw.cmd spring-boot:run

O executável incluído em bin/nexora-backend.jar pode ser iniciado com java -jar. Execute a partir da raiz backend para manter os caminhos relativos de uploads.

O frontend permanece em http://localhost:3000 e a API em http://localhost:8080. CORS mantém essa origem local. O frontend não foi modificado.

## Persistência e revisão necessária

spring.jpa.hibernate.ddl-auto=none e spring.sql.init.mode=never impedem alterações automáticas. O SQL aditivo fica fora das pastas de migração automática e só pode ser aplicado após sua autorização expressa, revisão do schema real e backup administrado por você.

Foram confirmadas no PostgreSQL as colunas nexo_setores.data_admissao e nexo_usuarios_auth.atualizado_em; elas foram reproduzidas no fixture isolado para testar as consultas administrativas. A referência inexistente a nexo_contratar.valor foi corrigida para valores de pedidos vinculados. A execução ponta a ponta com dados reais e envio real de e-mail continua pendente da configuração e da autorização do SQL.

Os contratos atuais dos endpoints foram mantidos, com campos adicionais de compatibilidade. Dados que não existem nos modelos, como foto/ano do reboque e veículo da ocorrência, retornam nulo; nenhum dado fictício é criado.

## Conteúdo

Inclui fontes completos, testes, Maven Wrapper, pom.xml, SQL pendente de autorização, documentação, relatórios de testes, uploads já existentes e executável. Não inclui cache Maven, target intermediário, configurações do editor, logs antigos ou credenciais locais. Todos os 137 arquivos Java originais foram preservados, alguns movidos; há 183 arquivos Java no total após esta implementação.
