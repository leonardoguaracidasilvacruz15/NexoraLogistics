# Inventário do código Java

Gerado após a organização de 18/11/2026. Os caminhos partem de `src/main/java/com/nexora/backend/`.

| Módulo | Arquivos Java |
|---|---:|
| administrativo | 27 |
| aplicacao | 1 |
| atendimento | 8 |
| autenticacao | 21 |
| central | 20 |
| cliente | 5 |
| compartilhado | 6 |
| config | 1 |
| contratacao | 7 |
| financeiro | 37 |
| fluxoservico | 3 |
| infraestrutura | 3 |
| motorista | 14 |
| operacional | 30 |
| pedidos | 6 |
| rastreamento | 8 |
| setores | 2 |

## administrativo

| Arquivo | Papel | Tabela mapeada, quando houver |
|---|---|---|
| `administrativo/auditoria/AdminAuditoriaController.java` | Controller | — |
| `administrativo/auditoria/AdminAuditoriaResponse.java` | DTO | — |
| `administrativo/auditoria/AdminAuditoriaService.java` | Service | — |
| `administrativo/auditoria/Auditoria.java` | Entity | `nexora.nexo_logs_auditoria` |
| `administrativo/auditoria/AuditoriaRegistroService.java` | Service | — |
| `administrativo/auditoria/AuditoriaRepository.java` | Repository | — |
| `administrativo/candidatos/AdminCandidatoRequest.java` | DTO | — |
| `administrativo/candidatos/AdminCandidatoResponse.java` | DTO | — |
| `administrativo/candidatos/AdminCandidatosController.java` | Controller | — |
| `administrativo/candidatos/AdminCandidatosService.java` | Service | — |
| `administrativo/candidatos/Candidato.java` | Entity | `nexora.nexo_candidatos` |
| `administrativo/candidatos/CandidatoArquivoService.java` | Service | — |
| `administrativo/candidatos/CandidatoRepository.java` | Repository | — |
| `administrativo/colaboradores/AdminColaboradoresController.java` | Controller | — |
| `administrativo/colaboradores/AdminColaboradoresService.java` | Service | — |
| `administrativo/colaboradores/AdminColaboradorRequest.java` | DTO | — |
| `administrativo/colaboradores/AdminColaboradorResponse.java` | DTO | — |
| `administrativo/controller/AdminOficiosController.java` | Controller | — |
| `administrativo/dto/AdminOficioRequest.java` | DTO | — |
| `administrativo/dto/AdminOficioResponse.java` | DTO | — |
| `administrativo/indicadores/AdminIndicadoresController.java` | Controller | — |
| `administrativo/indicadores/AdminIndicadoresResponse.java` | DTO | — |
| `administrativo/indicadores/AdminIndicadoresService.java` | Service | — |
| `administrativo/service/AdminOficiosService.java` | Service | — |
| `administrativo/setores/AdminSetoresController.java` | Controller | — |
| `administrativo/setores/AdminSetoresService.java` | Service | — |
| `administrativo/setores/AdminSetorResponse.java` | DTO | — |

## aplicacao

| Arquivo | Papel | Tabela mapeada, quando houver |
|---|---|---|
| `BackendApplication.java` | Classe de apoio | — |

## atendimento

| Arquivo | Papel | Tabela mapeada, quando houver |
|---|---|---|
| `atendimento/Atendimento.java` | Entity | `nexora.nexo_atendimentos` |
| `atendimento/AtendimentoArquivoService.java` | Service | — |
| `atendimento/AtendimentoController.java` | Controller | — |
| `atendimento/AtendimentoRepository.java` | Repository | — |
| `atendimento/AtendimentoRequest.java` | DTO | — |
| `atendimento/AtendimentoResponse.java` | DTO | — |
| `atendimento/AtendimentoService.java` | Service | — |
| `atendimento/MotoristaAtendimentoController.java` | Controller | — |

## autenticacao

| Arquivo | Papel | Tabela mapeada, quando houver |
|---|---|---|
| `autenticacao/controller/PerfilAutenticadoController.java` | Controller | — |
| `autenticacao/controller/UsuarioAuthController.java` | Controller | — |
| `autenticacao/controller/VerificacaoController.java` | Controller | — |
| `autenticacao/dto/LoginRequest.java` | DTO | — |
| `autenticacao/dto/VerificacaoComPinRequest.java` | DTO | — |
| `autenticacao/dto/VerificacaoUsuarioRequest.java` | DTO | — |
| `autenticacao/model/CodigoVerificacao.java` | Entity | `nexora.nexo_codigos_verificacao` |
| `autenticacao/model/PinSeguranca.java` | Entity | `nexora.nexo_pins_seguranca` |
| `autenticacao/model/TentativaVerificacao.java` | Entity | `nexora.nexo_tentativas_verificacao` |
| `autenticacao/model/UsuarioAuth.java` | Entity | `nexora.nexo_usuarios_auth` |
| `autenticacao/repository/CodigoVerificacaoRepository.java` | Repository | — |
| `autenticacao/repository/PinSegurancaRepository.java` | Repository | — |
| `autenticacao/repository/TentativaVerificacaoRepository.java` | Repository | — |
| `autenticacao/repository/UsuarioAuthRepository.java` | Repository | — |
| `autenticacao/seguranca/JwtAuthenticationFilter.java` | Filtro de segurança | — |
| `autenticacao/seguranca/SetorAutenticadoService.java` | Service | — |
| `autenticacao/service/CodigoVerificacaoService.java` | Service | — |
| `autenticacao/service/JwtService.java` | Service | — |
| `autenticacao/service/PinSegurancaService.java` | Service | — |
| `autenticacao/service/TentativaVerificacaoService.java` | Service | — |
| `autenticacao/service/UsuarioAuthService.java` | Service | — |

## central

| Arquivo | Papel | Tabela mapeada, quando houver |
|---|---|---|
| `central/controller/CentralClienteController.java` | Controller | — |
| `central/controller/CentralMotoristaController.java` | Controller | — |
| `central/controller/CentralOcorrenciasController.java` | Controller | — |
| `central/controller/CentralOficiosController.java` | Controller | — |
| `central/controller/CentralSetoresController.java` | Controller | — |
| `central/dto/CentralClienteAtendimentoResponse.java` | DTO | — |
| `central/dto/CentralClienteRespostaRequest.java` | DTO | — |
| `central/dto/CentralMotoristaAtendimentoResponse.java` | DTO | — |
| `central/dto/CentralMotoristaRespostaRequest.java` | DTO | — |
| `central/dto/CentralOcorrenciaRequest.java` | DTO | — |
| `central/dto/CentralOcorrenciaResponse.java` | DTO | — |
| `central/dto/CentralOficioRequest.java` | DTO | — |
| `central/dto/CentralOficioResponse.java` | DTO | — |
| `central/dto/CentralSetorRequest.java` | DTO | — |
| `central/dto/CentralSetorResponse.java` | DTO | — |
| `central/service/CentralClienteService.java` | Service | — |
| `central/service/CentralMotoristaService.java` | Service | — |
| `central/service/CentralOcorrenciasService.java` | Service | — |
| `central/service/CentralOficiosService.java` | Service | — |
| `central/service/CentralSetoresService.java` | Service | — |

## cliente

| Arquivo | Papel | Tabela mapeada, quando houver |
|---|---|---|
| `cliente/cadastro/CadastroClienteController.java` | Controller | — |
| `cliente/cadastro/CadastroClienteRequest.java` | DTO | — |
| `cliente/cadastro/CadastroClienteService.java` | Service | — |
| `cliente/cadastro/Cliente.java` | Entity | `nexora.nexo_clientes` |
| `cliente/cadastro/ClienteRepository.java` | Repository | — |

## compartilhado

| Arquivo | Papel | Tabela mapeada, quando houver |
|---|---|---|
| `compartilhado/atendimento/AtendimentoEvento.java` | Entity | `nexora.nexo_atendimento_eventos` |
| `compartilhado/atendimento/AtendimentoEventoRepository.java` | Repository | — |
| `compartilhado/comunicacao/ComunicacaoCompatibilidadeController.java` | Controller | — |
| `compartilhado/excecao/GlobalExceptionHandler.java` | Classe de apoio | — |
| `compartilhado/oficio/Oficio.java` | Entity | `nexora.nexo_oficios` |
| `compartilhado/oficio/OficioRepository.java` | Repository | — |

## config

| Arquivo | Papel | Tabela mapeada, quando houver |
|---|---|---|
| `config/SecurityConfig.java` | Configuração | — |

## contratacao

| Arquivo | Papel | Tabela mapeada, quando houver |
|---|---|---|
| `contratacao/Contratacao.java` | Entity | `nexora.nexo_contratar` |
| `contratacao/ContratacaoController.java` | Controller | — |
| `contratacao/ContratacaoRepository.java` | Repository | — |
| `contratacao/ContratacaoRequest.java` | DTO | — |
| `contratacao/ContratacaoResponse.java` | DTO | — |
| `contratacao/ContratacaoService.java` | Service | — |
| `contratacao/PagamentoSimuladoController.java` | Controller | — |

## financeiro

| Arquivo | Papel | Tabela mapeada, quando houver |
|---|---|---|
| `financeiro/controller/FinanceiroClientesController.java` | Controller | — |
| `financeiro/controller/FinanceiroController.java` | Controller | — |
| `financeiro/controller/FinanceiroMotoristasController.java` | Controller | — |
| `financeiro/controller/FinanceiroOficiosController.java` | Controller | — |
| `financeiro/controller/FinanceiroSetoresController.java` | Controller | — |
| `financeiro/dto/DefinirValorRequest.java` | DTO | — |
| `financeiro/dto/FinanceiroClienteResponse.java` | DTO | — |
| `financeiro/dto/FinanceiroContratacaoResponse.java` | DTO | — |
| `financeiro/dto/FinanceiroMotoristaDetalheResponse.java` | DTO | — |
| `financeiro/dto/FinanceiroMotoristaResponse.java` | DTO | — |
| `financeiro/dto/FinanceiroOficioRequest.java` | DTO | — |
| `financeiro/dto/FinanceiroOficioResponse.java` | DTO | — |
| `financeiro/dto/FinanceiroRequest.java` | DTO | — |
| `financeiro/dto/FinanceiroResponse.java` | DTO | — |
| `financeiro/dto/FinanceiroSetorRequest.java` | DTO | — |
| `financeiro/dto/FinanceiroSetorResponse.java` | DTO | — |
| `financeiro/estornos/Estorno.java` | Entity | `nexora.nexo_estornos` |
| `financeiro/estornos/EstornoController.java` | Controller | — |
| `financeiro/estornos/EstornoRepository.java` | Repository | — |
| `financeiro/estornos/EstornoService.java` | Service | — |
| `financeiro/lancamentos/LancamentoFinanceiro.java` | Entity | `nexora.nexo_lancamentos_financeiros` |
| `financeiro/lancamentos/LancamentoFinanceiroRepository.java` | Repository | — |
| `financeiro/lancamentos/LancamentoFinanceiroService.java` | Service | — |
| `financeiro/lancamentos/RelatoriosFinanceirosController.java` | Controller | — |
| `financeiro/painel/PainelFinanceiroController.java` | Controller | — |
| `financeiro/painel/PainelFinanceiroService.java` | Service | — |
| `financeiro/service/FinanceiroClientesService.java` | Service | — |
| `financeiro/service/FinanceiroMotoristasService.java` | Service | — |
| `financeiro/service/FinanceiroOficiosService.java` | Service | — |
| `financeiro/service/FinanceiroService.java` | Service | — |
| `financeiro/service/FinanceiroSetoresService.java` | Service | — |
| `financeiro/tickets/MensagemTicketFinanceiro.java` | Entity | `nexora.nexo_ticket_mensagens` |
| `financeiro/tickets/MensagemTicketFinanceiroRepository.java` | Repository | — |
| `financeiro/tickets/TicketFinanceiro.java` | Entity | `nexora.nexo_tickets_financeiros` |
| `financeiro/tickets/TicketFinanceiroController.java` | Controller | — |
| `financeiro/tickets/TicketFinanceiroRepository.java` | Repository | — |
| `financeiro/tickets/TicketFinanceiroService.java` | Service | — |

## fluxoservico

| Arquivo | Papel | Tabela mapeada, quando houver |
|---|---|---|
| `fluxoservico/EtapaServico.java` | Entity | `nexora.nexo_etapas_servico` |
| `fluxoservico/EtapaServicoRepository.java` | Repository | — |
| `fluxoservico/EtapaServicoService.java` | Service | — |

## infraestrutura

| Arquivo | Papel | Tabela mapeada, quando houver |
|---|---|---|
| `infraestrutura/armazenamento/LocalStorageService.java` | Service | — |
| `infraestrutura/armazenamento/StorageService.java` | Classe de apoio | — |
| `infraestrutura/email/EmailService.java` | Service | — |

## motorista

| Arquivo | Papel | Tabela mapeada, quando houver |
|---|---|---|
| `motorista/cadastro/CadastroMotoristaController.java` | Controller | — |
| `motorista/cadastro/CadastroMotoristaRepository.java` | Repository | — |
| `motorista/cadastro/CadastroMotoristaRequest.java` | DTO | — |
| `motorista/cadastro/CadastroMotoristaService.java` | Service | — |
| `motorista/cadastro/Motorista.java` | Entity | `nexora.nexo_motoristas` |
| `motorista/servicos/MotoristaViagemController.java` | Controller | — |
| `motorista/servicos/MotoristaViagemService.java` | Service | — |
| `motorista/servicos/Servicos.java` | Entity | `nexora.nexo_motorista_servicos` |
| `motorista/servicos/ServicosController.java` | Controller | — |
| `motorista/servicos/ServicosRepository.java` | Repository | — |
| `motorista/servicos/ServicosRequest.java` | DTO | — |
| `motorista/servicos/ServicosResponse.java` | DTO | — |
| `motorista/servicos/ServicosService.java` | Service | — |
| `motorista/servicos/ViagemResponse.java` | DTO | — |

## operacional

| Arquivo | Papel | Tabela mapeada, quando houver |
|---|---|---|
| `operacional/ComunicacaoSetor.java` | Entity | `nexora.nexo_comunicacoes_setores` |
| `operacional/ComunicacaoSetorRepository.java` | Repository | — |
| `operacional/controller/OperacionalMonitoramentoController.java` | Controller | — |
| `operacional/controller/OperacionalMotoristasController.java` | Controller | — |
| `operacional/controller/OperacionalOcorrenciasController.java` | Controller | — |
| `operacional/controller/OperacionalOficiosController.java` | Controller | — |
| `operacional/controller/OperacionalReboquesController.java` | Controller | — |
| `operacional/controller/OperacionalServicosController.java` | Controller | — |
| `operacional/controller/OperacionalSetoresController.java` | Controller | — |
| `operacional/dto/OperacionalMonitoramentoResponse.java` | DTO | — |
| `operacional/dto/OperacionalMotoristaResponse.java` | DTO | — |
| `operacional/dto/OperacionalOcorrenciaAcaoRequest.java` | DTO | — |
| `operacional/dto/OperacionalOcorrenciaRequest.java` | DTO | — |
| `operacional/dto/OperacionalOcorrenciaResponse.java` | DTO | — |
| `operacional/dto/OperacionalOficioRequest.java` | DTO | — |
| `operacional/dto/OperacionalOficioResponse.java` | DTO | — |
| `operacional/dto/OperacionalReboqueRequest.java` | DTO | — |
| `operacional/dto/OperacionalReboqueResponse.java` | DTO | — |
| `operacional/dto/OperacionalServicoResponse.java` | DTO | — |
| `operacional/dto/OperacionalSetorRequest.java` | DTO | — |
| `operacional/dto/OperacionalSetorResponse.java` | DTO | — |
| `operacional/Reboque.java` | Entity | `nexora.nexo_reboques` |
| `operacional/ReboqueRepository.java` | Repository | — |
| `operacional/service/OperacionalMonitoramentoService.java` | Service | — |
| `operacional/service/OperacionalMotoristasService.java` | Service | — |
| `operacional/service/OperacionalOcorrenciasService.java` | Service | — |
| `operacional/service/OperacionalOficiosService.java` | Service | — |
| `operacional/service/OperacionalReboquesService.java` | Service | — |
| `operacional/service/OperacionalServicosService.java` | Service | — |
| `operacional/service/OperacionalSetoresService.java` | Service | — |

## pedidos

| Arquivo | Papel | Tabela mapeada, quando houver |
|---|---|---|
| `pedidos/Pedido.java` | Entity | `nexora.nexo_pedidos` |
| `pedidos/PedidoController.java` | Controller | — |
| `pedidos/PedidoRepository.java` | Repository | — |
| `pedidos/PedidoRequest.java` | DTO | — |
| `pedidos/PedidoResponse.java` | DTO | — |
| `pedidos/PedidoService.java` | Service | — |

## rastreamento

| Arquivo | Papel | Tabela mapeada, quando houver |
|---|---|---|
| `rastreamento/LocalizacaoService.java` | Service | — |
| `rastreamento/Rastreamento.java` | Entity | `nexora.nexo_rastreamento` |
| `rastreamento/RastreamentoClienteResponse.java` | DTO | — |
| `rastreamento/RastreamentoController.java` | Controller | — |
| `rastreamento/RastreamentoInternoResponse.java` | DTO | — |
| `rastreamento/RastreamentoRepository.java` | Repository | — |
| `rastreamento/RastreamentoRequest.java` | DTO | — |
| `rastreamento/RastreamentoService.java` | Service | — |

## setores

| Arquivo | Papel | Tabela mapeada, quando houver |
|---|---|---|
| `setores/Setor.java` | Entity | `nexora.nexo_setores` |
| `setores/SetorRepository.java` | Repository | — |
