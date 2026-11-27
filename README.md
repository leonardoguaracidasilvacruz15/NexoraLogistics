# NEXORA Logistics

**Conectando cargas. Entregando confiança.**

Projeto de portfólio para gestão de transportes, com frontend em **Next.js e TypeScript**, backend em **Java e Spring Boot** e banco **PostgreSQL**. Reúne clientes, motoristas e setores internos em um fluxo de contratação, atendimento e acompanhamento de viagens.

> Os pagamentos e reembolsos apresentados no projeto são simulados, sem movimentação de dinheiro real.

![Página inicial da Nexora Logistics](docs/imagens/inicio.png)

## Perfis e funcionalidades

### Cliente

Solicita transporte informando coleta, entrega e carga; acompanha pedidos e a viagem; confirma o pagamento simulado após a liberação do Financeiro. Também conversa com a Central, recebe notificações e consulta seu histórico de reembolsos.

### Motorista

Consulta e aceita serviços disponíveis, acompanha coleta e destino no mapa e compartilha sua localização durante a viagem. Registra chegada e saída da coleta e da entrega, com horários gravados pelo servidor. Pode abrir ocorrências e, quando habilitado, receber chamados de reboque para aceitar.

![Mapa do motorista com percurso, caminhão, destino e horários registrados](docs/imagens/motorista-rota.png)

*Registro de uma viagem de demonstração. Ao concluir, o GPS é desligado e os detalhes ficam disponíveis no histórico.*

### Central

Recebe atendimentos de clientes e motoristas, responde às solicitações e encaminha demandas financeiras ao Financeiro. Solicitações de socorro são encaminhadas ao Operacional, enquanto a Central acompanha as informações do reboque.

### Operacional

Acompanha serviços e posições dos motoristas no mapa. Em **Ocorrências**, consulta mensagens e envia orientações ao motorista. Em **Reboques**, acompanha situação, responsável e horários do atendimento, além de disponibilizar chamados aos motoristas habilitados. O primeiro aceite válido assume o serviço.

### Financeiro

Analisa contratações, define valores e libera o pagamento ao Cliente. Após a confirmação, libera a ordem de serviço para aceite do Motorista. Também acompanha lançamentos, fluxo de caixa, balanço, solicitações encaminhadas pela Central e reembolsos simulados.

### Administrador

Consulta indicadores e gráficos, gerencia a situação de colaboradores, analisa candidaturas e envia mensagens aos setores. A **Auditoria** permite visualizar ações da Central, Financeiro e Operacional, com responsável, conteúdo registrado, data e hora, somente para consulta.

## Fluxo do negócio: da solicitação à entrega

1. O **Cliente** solicita o transporte.
2. O **Financeiro** analisa, define o valor e libera o pagamento.
3. O **Cliente** confirma o pagamento simulado.
4. O **Financeiro** libera a ordem de serviço.
5. O **Motorista** aceita e executa a viagem, registrando as etapas.
6. O **Operacional** acompanha o serviço e a localização compartilhada.
7. A **Central** atende e encaminha solicitações; o **Administrador** acompanha os registros e resultados dos setores.

### Atendimento, reembolso e socorro

- **Atendimento:** o Cliente ou Motorista abre uma solicitação para a Central. A Central responde ou encaminha ao setor responsável, mantendo o vínculo com o atendimento original para que o titular consulte a resposta.
- **Questões financeiras e reembolsos:** a Central direciona a solicitação ao Financeiro. O setor analisa e registra sua decisão; o Cliente acompanha a resposta e, quando existe uma solicitação estruturada de reembolso vinculada ao pedido, seu histórico. A devolução é simulada.
- **Ocorrência e reboque:** o Motorista relata o problema, a Central encaminha a solicitação de reboque ao Operacional e o Operacional disponibiliza o chamado. Motoristas habilitados podem aceitar; o primeiro aceite válido assume o atendimento. As etapas de aceite, início e conclusão ficam registradas.
- **Acompanhamento interno:** mensagens de ocorrência e situação do reboque são apresentadas separadamente. A Auditoria do Administrador reúne as ações registradas dos três setores, com data e hora.

### O que conecta as telas

Os perfis trabalham sobre registros relacionados no mesmo banco. Uma contratação pode gerar uma ordem de serviço; essa ordem recebe um motorista no aceite e passa a ter acompanhamento e horários de execução. Por isso, uma alteração autorizada em um perfil pode ser consultada por outro perfil envolvido no processo.

As notificações avisam sobre atualizações relevantes. O compartilhamento de posição alimenta os mapas do Motorista e do Operacional; o Cliente recebe as informações de acompanhamento destinadas ao seu pedido, sem acesso aos dados internos completos.

## Acesso e cadastro

Cadastro separado para Cliente e Motorista, verificação por código enviado por e-mail e autenticação com JWT. Setores e Administrador possuem verificação com PIN. As permissões e a titularidade dos registros são verificadas no backend.

![Escolha de cadastro entre Cliente e Motorista](docs/imagens/cadastro.png)

<details>
<summary>Ver tela de verificação de usuário</summary>

![Tela de verificação por código de e-mail](docs/imagens/verificacao.png)

</details>

## Trabalhe conosco

Formulário público para candidatura com currículo em PDF de até 5 MB. O Administrador recebe a candidatura e acompanha as etapas do processo seletivo. Enviar currículo não cria uma conta de acesso aos setores.

![Página Trabalhe conosco com envio de currículo](docs/imagens/trabalhe-conosco.png)

## Tecnologias

| Camada | Tecnologias |
| --- | --- |
| Frontend | Next.js, React, TypeScript e Tailwind CSS |
| Backend | Java 21, Spring Boot 4, Spring Security, Spring Data JPA, Bean Validation e JdbcTemplate |
| Banco de dados | PostgreSQL; H2 nos testes |
| Testes do backend | JUnit, MockMvc e Mockito |
| Autenticação | JWT, BCrypt, código por e-mail e PIN nos perfis internos |
| Mapas | Leaflet, OpenStreetMap, Photon e OSRM |
| Integração de e-mail | Brevo |

O frontend desenha os marcadores e o percurso. O backend controla acesso, persiste posições e trajetos e fornece os dados usados no acompanhamento. O GPS depende da permissão do navegador, da tela aberta e do compartilhamento ativado; não é rastreamento em segundo plano.

### Papel de cada tecnologia

- **Next.js, React e TypeScript:** constroem as páginas e componentes de cada perfil, organizam a navegação e a integração tipada com a API.
- **Tailwind CSS e Lucide:** compõem o estilo das telas, os cartões, botões e ícones da interface.
- **Java 21 e Spring Boot:** implementam a API REST e as regras do negócio, como liberar pagamento, aceitar serviço e registrar chegada e saída.
- **Spring Security, JWT e BCrypt:** controlam autenticação e acesso. BCrypt confere a senha armazenada como hash; o JWT assinado é emitido após a verificação e enviado nas chamadas autenticadas. O backend também consulta o estado atual da conta e verifica perfil, setor e titularidade.
- **Spring Data JPA e JdbcTemplate:** acessam o PostgreSQL. JPA mapeia entidades e repositórios; JdbcTemplate é usado em consultas SQL, incluindo consolidações administrativas. Transações e bloqueios coordenam operações que precisam permanecer consistentes, como o aceite de serviços.
- **Bean Validation e DTOs:** validam entradas e definem os dados recebidos e devolvidos pela API, evitando tratar o formato da tela como se fosse a entidade completa do banco.
- **Leaflet e OpenStreetMap:** exibem o mapa e sua base visual. Os marcadores personalizados usam SVG para representar caminhão, coleta e destino.
- **Photon:** transforma os endereços de coleta e entrega em coordenadas. **OSRM:** calcula a geometria do percurso pelas ruas. O caminho calculado não garante restrições específicas para veículos de carga.
- **Brevo:** envia o código de verificação por e-mail; requer configuração de chave e remetente autorizado.
- **H2, JUnit, MockMvc e Mockito:** permitem testar regras, endpoints e permissões em ambiente de teste, incluindo cenários de acesso negado e conflitos de estado.

### Organização da aplicação

```text
Interface do perfil
    -> requisição HTTP para a API
    -> autenticação e permissões
    -> controller
    -> service com regras de negócio
    -> repository / JdbcTemplate
    -> PostgreSQL
    -> DTO de resposta para a interface
```

Além dos registros principais, o backend mantém eventos de atendimento, notificações, horários e auditoria. As telas fazem consultas à API para apresentar as mudanças; o navegador não se conecta diretamente ao PostgreSQL.

## Estrutura

```text
NexoraLogistics/
├── backend/       # API, regras de negócio, banco e testes
├── frontend/      # Interfaces e integração com a API
├── docs/imagens/  # Capturas de tela utilizadas neste README
└── README.md
```

## Executar localmente

É necessário Java 21, Node.js compatível com o Next.js 16 e PostgreSQL configurado. Para preparar o banco e as variáveis de ambiente, consulte o [guia do backend](backend/README-NEXORA.md), os [scripts SQL](backend/database/) e o [exemplo de configuração](backend/CONFIGURACAO.env.example). O arquivo de exemplo não é carregado automaticamente; as variáveis devem ser definidas no ambiente.

Backend, no PowerShell:

```powershell
cd backend
powershell -NoProfile -ExecutionPolicy Bypass -File .\iniciar.ps1
```

Frontend, em outro terminal:

```powershell
cd frontend
npm ci
npm run dev
```

Acesse **http://localhost:3000**. A API utiliza **http://localhost:8080** na configuração local padrão. Credenciais reais e dados enviados pelos usuários não devem ser versionados.

## Testes

```powershell
# Na pasta backend
.\mvnw.cmd test

# Na pasta frontend
npm test
npm run lint
```

Os testes normais do backend usam H2. As verificações específicas de PostgreSQL são opcionais e possuem configuração própria, descrita na documentação do backend.

---

Desenvolvido por [Leonardo Guaraci da Silva Cruz](https://github.com/leonardoguaracidasilvacruz15) como projeto de estudo e portfólio.
