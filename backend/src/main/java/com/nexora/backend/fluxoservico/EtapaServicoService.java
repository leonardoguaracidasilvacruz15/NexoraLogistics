package com.nexora.backend.fluxoservico;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.util.HexFormat;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class EtapaServicoService {

  private final EtapaServicoRepository etapaServicoRepository;

  private final String segredoFluxo;

  // =========================================================
  // CONSTRUTOR / INJEÇÃO DE DEPENDÊNCIAS
  // =========================================================

  public EtapaServicoService(
      EtapaServicoRepository etapaServicoRepository,
      @Value("${nexora.fluxo.secret}") String segredoFluxo) {
    this.etapaServicoRepository = etapaServicoRepository;
    this.segredoFluxo = segredoFluxo;
  }

  // =========================================================
  // CRIAR ETAPA
  // =========================================================

  public void criarEtapa(Long contratacaoId, String etapa) {

    LocalDateTime criadoEm = LocalDateTime.now().truncatedTo(java.time.temporal.ChronoUnit.MICROS);

    String status = "ATIVA";

    String assinatura = gerarAssinatura(contratacaoId, etapa, status, criadoEm);

    EtapaServico etapaServico = new EtapaServico();

    etapaServico.setContratacaoId(contratacaoId);

    etapaServico.setEtapa(etapa);

    etapaServico.setStatus(status);

    etapaServico.setCriadoEm(criadoEm);

    etapaServico.setAssinatura(assinatura);

    etapaServicoRepository.save(etapaServico);
  }

  // =========================================================
  // BUSCAR E VALIDAR ETAPA ATIVA
  // =========================================================

  public EtapaServico buscarEtapaAtiva(Long contratacaoId, String etapa) {

    EtapaServico etapaServico =
        etapaServicoRepository
            .findByContratacaoIdAndEtapaAndStatus(contratacaoId, etapa, "ATIVA")
            .orElseThrow(
                () -> new IllegalStateException("Etapa anterior não encontrada ou já consumida."));

    validarAssinatura(etapaServico);

    return etapaServico;
  }

  // =========================================================
  // CONSUMIR ETAPA
  // =========================================================

  public void consumirEtapa(Long contratacaoId, String etapa) {

    EtapaServico etapaServico = buscarEtapaAtiva(contratacaoId, etapa);

    etapaServico.setStatus("CONSUMIDA");

    etapaServico.setConsumidoEm(LocalDateTime.now());

    // Como o status mudou, geramos uma nova assinatura.

    String novaAssinatura =
        gerarAssinatura(
            etapaServico.getContratacaoId(),
            etapaServico.getEtapa(),
            etapaServico.getStatus(),
            etapaServico.getCriadoEm());

    etapaServico.setAssinatura(novaAssinatura);

    etapaServicoRepository.save(etapaServico);
  }

  // =========================================================
  // VALIDAR ASSINATURA
  // =========================================================

  private void validarAssinatura(EtapaServico etapaServico) {

    String assinaturaEsperada =
        gerarAssinatura(
            etapaServico.getContratacaoId(),
            etapaServico.getEtapa(),
            etapaServico.getStatus(),
            etapaServico.getCriadoEm());

    boolean assinaturaValida =
        MessageDigest.isEqual(
            assinaturaEsperada.getBytes(StandardCharsets.UTF_8),
            etapaServico.getAssinatura().getBytes(StandardCharsets.UTF_8));

    if (!assinaturaValida) {

      throw new IllegalStateException("Falha de integridade na etapa do serviço.");
    }
  }

  // =========================================================
  // GERAR ASSINATURA HMAC-SHA256
  // =========================================================

  private String gerarAssinatura(
      Long contratacaoId, String etapa, String status, LocalDateTime criadoEm) {

    try {

      String dados = contratacaoId + "|" + etapa + "|" + status + "|" + criadoEm;

      Mac mac = Mac.getInstance("HmacSHA256");

      SecretKeySpec chave =
          new SecretKeySpec(segredoFluxo.getBytes(StandardCharsets.UTF_8), "HmacSHA256");

      mac.init(chave);

      byte[] resultado = mac.doFinal(dados.getBytes(StandardCharsets.UTF_8));

      return HexFormat.of().formatHex(resultado);

    } catch (Exception e) {

      throw new IllegalStateException("Erro ao gerar assinatura da etapa.", e);
    }
  }
}
