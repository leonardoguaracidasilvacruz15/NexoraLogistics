package com.nexora.backend.rastreamento;

import org.springframework.stereotype.Service;

@Service
public class LocalizacaoService {

    // =========================================================
    // CONVERTER COORDENADAS EM LOCALIZAÇÃO APROXIMADA
    // =========================================================

    public String obterLocalizacaoAproximada(
            Double latitude,
            Double longitude
    ) {

        if (latitude == null || longitude == null) {

            return "Localização indisponível";
        }


        // =====================================================
        // DUQUE DE CAXIAS / BAIXADA FLUMINENSE
        // =====================================================

        if (
                latitude >= -22.90
                && latitude <= -22.60
                && longitude >= -43.45
                && longitude <= -43.10
        ) {

            return "Duque de Caxias - RJ";
        }


        // =====================================================
        // RIO DE JANEIRO
        // =====================================================

        if (
                latitude >= -23.10
                && latitude <= -22.75
                && longitude >= -43.80
                && longitude <= -43.05
        ) {

            return "Rio de Janeiro - RJ";
        }


        // =====================================================
        // REGIÃO DESCONHECIDA
        // =====================================================

        return "Localização em trânsito";
    }
}