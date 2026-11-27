package com.nexora.backend.rastreamento;
import jakarta.persistence.*;
import java.time.LocalDateTime;
@Entity @Table(name="nexo_rotas_monitoradas",schema="nexora")
public class RotaMonitorada {
 @Id @Column(length=80) String id;
 @Column(name="pontos_json",columnDefinition="text") String pontosJson;
 Double latitude;Double longitude;Double velocidade;
 @Column(name="precisao_metros") Double precisaoMetros;
 @Column(name="atualizado_em") LocalDateTime atualizadoEm;
 @Column(name="avaliado_em") LocalDateTime avaliadoEm;
 @Column(name="distancia_rota_metros") Double distanciaRotaMetros;
 @Column(name="fora_rota",nullable=false) boolean foraRota;
 @Column(name="leituras_fora",nullable=false) int leiturasFora;
 @Column(nullable=false) int episodio;
}
