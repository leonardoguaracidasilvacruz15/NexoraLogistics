# Endpoints implementados

Base e sufixos extraídos das anotações dos Controllers. Mantidos os endpoints existentes; consultar os DTOs para campos.

## AdminAuditoriaController.java

- GET /api/adm/auditoria
- GET /api/adm/auditoria/total

## AdminCandidatosController.java

- POST /api/trabalhe-conosco/candidaturas
- GET /api/adm/candidatos
- GET /api/adm/candidatos/status/{status}
- GET /api/adm/candidatos/{id}
- GET /api/adm/candidatos/{id}/curriculo
- POST /api/adm/candidatos/{id}/agendar
- POST /api/adm/candidatos/{id}/entrevistado
- POST /api/adm/candidatos/{id}/aprovar
- POST /api/adm/candidatos/{id}/reprovar

## AdminColaboradoresController.java

- GET /api/adm/colaboradores
- GET /api/adm/colaboradores/{id}
- PUT /api/adm/colaboradores/{id}

## AdminOficiosController.java

- GET /api/adm/oficios
- GET /api/adm/oficios/recebidos
- GET /api/adm/oficios/{id}
- GET /api/adm/oficios/{id}/arquivo
- POST /api/adm/oficios

## AdminIndicadoresController.java

- GET /api/adm/indicadores

## AdminSetoresController.java

- GET /api/adm/setores
- GET /api/adm/setores/comunicacoes
- GET /api/adm/setores/{id}

## AtendimentoController.java

- POST /api/cliente/atendimentos
- GET /api/cliente/atendimentos
- GET /api/cliente/atendimentos/{atendimentoId}/arquivo

## MotoristaAtendimentoController.java

- POST /api/motorista/atendimentos
- GET /api/motorista/atendimentos
- GET /api/motorista/atendimentos/status/{status}
- GET /api/motorista/atendimentos/{atendimentoId}/arquivo

## CadastroClienteController.java

- POST /api/cadastro/cliente

## CadastroMotoristaController.java

- POST /api/cadastro/motorista

## CentralClienteController.java

- GET /api/central/clientes/atendimentos
- GET /api/central/clientes/atendimentos/{id}
- POST /api/central/clientes/atendimentos/{id}/respostas

## CentralMotoristaController.java

- GET /api/central/motoristas/atendimentos
- GET /api/central/motoristas/atendimentos/{id}
- POST /api/central/motoristas/atendimentos/{id}/respostas

## CentralOcorrenciasController.java

- GET /api/central/ocorrencias
- GET /api/central/ocorrencias/{id}
- POST /api/central/ocorrencias/{id}/responder
- PATCH /api/central/ocorrencias/{id}/status
- POST /api/central/ocorrencias/{id}/encaminhar-reboque
- POST /api/central/ocorrencias/{id}/encaminhar-operacional

## CentralOficiosController.java

- GET /api/central/oficios
- GET /api/central/oficios/recebidos
- GET /api/central/oficios/{id}
- GET /api/central/oficios/{id}/arquivo
- POST /api/central/oficios

## CentralSetoresController.java

- POST /api/central/comunicacoes
- GET /api/central/comunicacoes/recebidas
- GET /api/central/comunicacoes/enviadas

## ContratacaoController.java

- POST /api/cliente/contratacoes
- GET /api/cliente/contratacoes

## ComunicacaoCompatibilidadeController.java

- POST /api/setor/comunicacoes
- GET /api/setor/comunicacoes/recebidas
- GET /api/setor/comunicacoes/enviadas

## PerfilAutenticadoController.java

- GET /api/perfil

## UsuarioAuthController.java

- POST /api/login

## VerificacaoController.java

- POST /api/verificacao/cadastro
- POST /api/verificacao/usuario
- POST /api/verificacao/setor
- POST /api/verificacao/adm

## FinanceiroClientesController.java

- GET /api/financeiro/clientes

## FinanceiroController.java

- GET /api/financeiro/contratacoes
- POST /api/financeiro/analisar
- POST /api/financeiro/liberar-pagamento/{contratacaoId}
- POST /api/financeiro/confirmar-pagamento/{contratacaoId}
- POST /api/financeiro/liberar-ordem-servico/{contratacaoId}

## FinanceiroMotoristasController.java

- GET /api/financeiro/motoristas

## FinanceiroOficiosController.java

- GET /api/financeiro/oficios
- GET /api/financeiro/oficios/recebidos
- GET /api/financeiro/oficios/{id}
- GET /api/financeiro/oficios/{id}/arquivo
- POST /api/financeiro/oficios

## FinanceiroSetoresController.java

- POST /api/financeiro/comunicacoes
- GET /api/financeiro/comunicacoes/recebidas
- GET /api/financeiro/comunicacoes/enviadas

## MotoristaViagemController.java

- GET /api/motorista/viagens

## ServicosController.java

- GET /api/motorista/servicos/disponiveis
- POST /api/motorista/servicos/aceitar
- GET /api/motorista/servicos/aceitos

## OperacionalMonitoramentoController.java

- GET /api/operacional/monitoramento
- GET /api/operacional/monitoramento/servico/{servicoId}

## OperacionalMotoristasController.java

- GET /api/operacional/motoristas
- GET /api/operacional/motoristas/em-atendimento
- GET /api/operacional/motoristas/sem-atendimento
- GET /api/operacional/motoristas/{motoristaId}
- GET /api/operacional/motoristas/{motoristaId}/historico

## OperacionalOcorrenciasController.java

- GET /api/operacional/ocorrencias
- GET /api/operacional/ocorrencias/status/{status}
- GET /api/operacional/ocorrencias/{id}
- POST /api/operacional/ocorrencias
- POST /api/operacional/ocorrencias/{id}/iniciar
- POST /api/operacional/ocorrencias/{id}/resolver
- POST /api/operacional/ocorrencias/{id}/reabrir
- POST /api/operacional/ocorrencias/{id}/responder
- PATCH /api/operacional/ocorrencias/{id}/status
- POST /api/operacional/ocorrencias/{id}/encaminhar-reboque

## OperacionalOficiosController.java

- GET /api/operacional/oficios
- GET /api/operacional/oficios/recebidos
- GET /api/operacional/oficios/{id}
- GET /api/operacional/oficios/{id}/arquivo
- POST /api/operacional/oficios

## OperacionalReboquesController.java

- GET /api/operacional/reboques
- GET /api/operacional/reboques/status/{status}
- GET /api/operacional/reboques/{id}
- POST /api/operacional/reboques
- PUT /api/operacional/reboques/{id}
- POST /api/operacional/reboques/{id}/vincular/{servicoId}
- POST /api/operacional/reboques/{id}/liberar
- POST /api/operacional/reboques/{id}/manutencao
- POST /api/operacional/reboques/{id}/finalizar-manutencao
- GET /api/operacional/reboques/{id}/historico

## OperacionalServicosController.java

- GET /api/operacional/servicos
- GET /api/operacional/servicos/disponiveis
- GET /api/operacional/servicos/atendimentos
- GET /api/operacional/servicos/{servicoId}

## OperacionalSetoresController.java

- POST /api/operacional/comunicacoes
- GET /api/operacional/comunicacoes/recebidas
- GET /api/operacional/comunicacoes/enviadas

## PedidoController.java

- POST /api/cliente/pedidos
- GET /api/cliente/pedidos

## RastreamentoController.java

- POST /api/rastreamento/motorista/atualizar
- GET /api/rastreamento/interno/motorista/{motoristaId}
- GET /api/rastreamento/cliente/atual
- GET /api/rastreamento/cliente/{contratacaoId}

