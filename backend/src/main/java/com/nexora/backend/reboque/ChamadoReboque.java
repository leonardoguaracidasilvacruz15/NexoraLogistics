package com.nexora.backend.reboque;
import jakarta.persistence.*;
import java.time.LocalDateTime;
@Entity @Table(name="nexo_chamados_reboque",schema="nexora")
public class ChamadoReboque {
 public Long getMotoristaId(){return motoristaId;}
 public String getStatus(){return status;}
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) Long id;
 @Column(name="ocorrencia_id",nullable=false,unique=true) Long ocorrenciaId;
 @Column(name="origem_atendimento_id",nullable=false,unique=true) Long origemAtendimentoId;
 @Column(name="solicitante_usuario_id",nullable=false) Long solicitanteUsuarioId;
 @Column(name="motorista_id") Long motoristaId;
 @Column(nullable=false,length=30) String status;
 @Column(nullable=false,length=4000) String descricao;
 @Column(nullable=false,length=500) String localizacao;
 @Column(name="criado_em",nullable=false) LocalDateTime criadoEm;
 @Column(name="aceito_em") LocalDateTime aceitoEm;
 @Column(name="iniciado_em") LocalDateTime iniciadoEm;
 @Column(name="concluido_em") LocalDateTime concluidoEm;
}
