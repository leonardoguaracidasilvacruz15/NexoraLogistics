package com.nexora.backend.cliente.cadastro;

import com.nexora.backend.autenticacao.model.UsuarioAuth;
import com.nexora.backend.autenticacao.repository.UsuarioAuthRepository;

import com.nexora.backend.autenticacao.service.CodigoVerificacaoService;
import com.nexora.backend.infraestrutura.email.EmailService;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
public class CadastroClienteService {

    private final ClienteRepository clienteRepository;

    private final UsuarioAuthRepository usuarioAuthRepository;

    private final PasswordEncoder passwordEncoder;

    private final CodigoVerificacaoService codigoVerificacaoService;

    private final EmailService emailService;

    public CadastroClienteService(
            ClienteRepository clienteRepository,
            UsuarioAuthRepository usuarioAuthRepository,
            PasswordEncoder passwordEncoder,
            CodigoVerificacaoService codigoVerificacaoService,
            EmailService emailService
    ) {

        this.clienteRepository =
                clienteRepository;

        this.usuarioAuthRepository =
                usuarioAuthRepository;

        this.passwordEncoder =
                passwordEncoder;

        this.codigoVerificacaoService =
                codigoVerificacaoService;

        this.emailService =
                emailService;
    }

    @Transactional
    public Cliente cadastrar(
            CadastroClienteRequest request
    ) {

        // =====================================================
        // 1. VALIDAR SENHAS
        // =====================================================

        if (
                !request
                        .getSenha()
                        .equals(
                                request.getConfirmarSenha()
                        )
        ) {

            throw new IllegalArgumentException(
                    "Senha e confirmação de senha não coincidem"
            );
        }

        // =====================================================
        // 2. VERIFICAR E-MAIL
        // =====================================================

        if (
                usuarioAuthRepository
                        .findByEmail(
                                request.getEmail()
                        )
                        .isPresent()
        ) {

            throw new IllegalArgumentException(
                    "E-mail já cadastrado"
            );
        }

        // =====================================================
        // 3. VERIFICAR CPF
        // =====================================================

        if (
                clienteRepository
                        .existsByCpf(
                                request.getCpf()
                        )
        ) {

            throw new IllegalArgumentException(
                    "CPF já cadastrado"
            );
        }

        // =====================================================
        // 4. CRIAR USUÁRIO DE AUTENTICAÇÃO
        // =====================================================

        UsuarioAuth usuario =
                new UsuarioAuth();

        usuario.setNome(
                request.getNome()
        );

        usuario.setEmail(
                request.getEmail()
        );

        // =====================================================
        // SENHA NUNCA VAI PURA PARA O BANCO
        // =====================================================

        usuario.setSenhaHash(
                passwordEncoder.encode(
                        request.getSenha()
                )
        );

        usuario.setTipoUsuario(
                "CLIENTE"
        );

        // =====================================================
        // CONTA AGUARDA CONFIRMAÇÃO DO E-MAIL
        // =====================================================

        usuario.setAtivo(
                false
        );

        usuario.setBloqueado(
                false
        );

        usuario.setTentativasLogin(
                0
        );

        // =====================================================
        // 5. SALVAR USUÁRIO
        // =====================================================

        UsuarioAuth usuarioSalvo =
                usuarioAuthRepository.save(
                        usuario
                );

        // =====================================================
        // 6. CRIAR PERFIL CLIENTE
        // =====================================================

        Cliente cliente =
                new Cliente();

        // LIGA nexo_clientes COM nexo_usuarios_auth

        cliente.setUsuarioId(
                usuarioSalvo.getId()
        );

        cliente.setCpf(
                request.getCpf()
        );

        cliente.setDataNascimento(
                request.getDataNascimento()
        );

        cliente.setTelefone(
                request.getTelefone()
        );

        cliente.setCep(
                request.getCep()
        );

        cliente.setLogradouro(
                request.getLogradouro()
        );

        cliente.setNumero(
                request.getNumero()
        );

        cliente.setComplemento(
                request.getComplemento()
        );

        cliente.setBairro(
                request.getBairro()
        );

        cliente.setCidade(
                request.getCidade()
        );

        cliente.setUf(
                request.getUf()
        );

        cliente.setDocumentoFrenteUrl(
                request.getDocumentoFrenteUrl()
        );

        cliente.setDocumentoVersoUrl(
                request.getDocumentoVersoUrl()
        );

        cliente.setFotoPerfilUrl(
                request.getFotoPerfilUrl()
        );

        LocalDateTime agora =
                LocalDateTime.now();

        cliente.setCriadoEm(
                agora
        );

        cliente.setAtualizadoEm(
                agora
        );

        // =====================================================
        // 7. SALVAR CLIENTE
        // =====================================================

        Cliente clienteSalvo =
                clienteRepository.save(
                        cliente
                );

        // =====================================================
        // 8. GERAR CÓDIGO DE VERIFICAÇÃO
        // =====================================================

        String codigo =
                codigoVerificacaoService
                        .gerarCodigo(
                                usuarioSalvo.getId()
                        );

        // =====================================================
        // 9. ENVIAR CÓDIGO PELO BREVO
        // =====================================================

        emailService
                .enviarCodigoVerificacao(
                        usuarioSalvo.getEmail(),
                        codigo
                );

        // =====================================================
        // 10. RETORNAR CLIENTE CRIADO
        // =====================================================

        return clienteSalvo;
    }
}