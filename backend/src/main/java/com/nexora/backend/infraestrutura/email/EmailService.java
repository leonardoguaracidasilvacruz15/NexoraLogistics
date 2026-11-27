package com.nexora.backend.infraestrutura.email;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

@Service
public class EmailService {

    private final RestClient restClient;

    private final String apiKey;
    private final String senderEmail;
    private final String senderName;


    public EmailService(
            @Value("${brevo.api-key}") String apiKey,
            @Value("${brevo.sender-email}") String senderEmail,
            @Value("${brevo.sender-name}") String senderName
    ) {

        this.apiKey = apiKey;
        this.senderEmail = senderEmail;
        this.senderName = senderName;

        this.restClient = RestClient.builder()
                .baseUrl("https://api.brevo.com/v3")
                .build();
    }


    public void enviarCodigoVerificacao(
            String email,
            String codigo
    ) {

        String html = """
                <div style="font-family: Arial, sans-serif;">

                    <h2>NEXORA Logistics</h2>

                    <p>
                        Seu código de verificação é:
                    </p>

                    <h1 style="letter-spacing: 4px;">
                        %s
                    </h1>

                    <p>
                        Este código é válido por 10 minutos.
                    </p>

                    <p>
                        Se você não solicitou este acesso,
                        ignore este e-mail.
                    </p>

                </div>
                """.formatted(codigo);


        Map<String, Object> corpo = Map.of(

                "sender", Map.of(
                        "name", senderName,
                        "email", senderEmail
                ),

                "to", List.of(
                        Map.of(
                                "email", email
                        )
                ),

                "subject",
                "NEXORA Logistics - Código de verificação",

                "htmlContent",
                html
        );


        try {

            restClient.post()
                    .uri("/smtp/email")
                    .header("api-key", apiKey)
                    .header(
                            HttpHeaders.ACCEPT,
                            MediaType.APPLICATION_JSON_VALUE
                    )
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(corpo)
                    .retrieve()
                    .toBodilessEntity();

        } catch (Exception e) {

            throw new RuntimeException(
                    "Erro ao enviar código de verificação pela Brevo.",
                    e
            );
        }
    }
}