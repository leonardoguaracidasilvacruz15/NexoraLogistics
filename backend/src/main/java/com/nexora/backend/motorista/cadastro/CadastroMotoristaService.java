package com.nexora.backend.motorista.cadastro;

import com.nexora.backend.autenticacao.model.UsuarioAuth;
import com.nexora.backend.autenticacao.repository.UsuarioAuthRepository;

import com.nexora.backend.autenticacao.service.CodigoVerificacaoService;
import com.nexora.backend.infraestrutura.email.EmailService;

import com.nexora.backend.infraestrutura.armazenamento.StorageService;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class CadastroMotoristaService {
    private static final Logger log = LoggerFactory.getLogger(CadastroMotoristaService.class);

        private final CadastroMotoristaRepository motoristaRepository;

        private final UsuarioAuthRepository usuarioAuthRepository;

        private final PasswordEncoder passwordEncoder;

        private final CodigoVerificacaoService codigoVerificacaoService;

        private final EmailService emailService;

        private final StorageService storageService;

        public CadastroMotoristaService(
                        CadastroMotoristaRepository motoristaRepository,
                        UsuarioAuthRepository usuarioAuthRepository,
                        PasswordEncoder passwordEncoder,
                        CodigoVerificacaoService codigoVerificacaoService,
                        EmailService emailService,
                        StorageService storageService) {

                this.motoristaRepository = motoristaRepository;

                this.usuarioAuthRepository = usuarioAuthRepository;

                this.passwordEncoder = passwordEncoder;

                this.codigoVerificacaoService = codigoVerificacaoService;

                this.emailService = emailService;

                this.storageService = storageService;
        }

        @Transactional
        public Motorista cadastrar(
                        CadastroMotoristaRequest request,
                        MultipartFile cnhFrente,
                        MultipartFile cnhVerso,
                        MultipartFile curriculo,
                        MultipartFile documentoFrente,
                        MultipartFile documentoVerso,
                        MultipartFile fotoPerfil) {

                // =====================================================
                // 1. VALIDAR SENHAS
                // =====================================================

                if (!request
                                .getSenha()
                                .equals(
                                                request.getConfirmarSenha())) {

                        throw new IllegalArgumentException(
                                        "Senha e confirmação de senha não coincidem");
                }

                // =====================================================
                // 2. VERIFICAR E-MAIL
                // =====================================================

                if (usuarioAuthRepository
                                .findByEmail(
                                                request.getEmail())
                                .isPresent()) {

                        throw new IllegalArgumentException(
                                        "E-mail já cadastrado");
                }

                // =====================================================
                // 3. VERIFICAR CPF
                // =====================================================

                if (motoristaRepository
                                .existsByCpf(
                                                request.getCpf())) {

                        throw new IllegalArgumentException(
                                        "CPF já cadastrado");
                }

                // =====================================================
                // 4. VERIFICAR CNH
                // =====================================================

                if (motoristaRepository
                                .existsByCnh(
                                                request.getCnh())) {

                        throw new IllegalArgumentException(
                                        "CNH já cadastrada");
                }

                // =====================================================
                // 5. CRIAR USUÁRIO DE AUTENTICAÇÃO
                // =====================================================

                UsuarioAuth usuario = new UsuarioAuth();

                usuario.setNome(
                                request.getNome());

                usuario.setEmail(
                                request.getEmail());

                // =====================================================
                // SENHA NUNCA VAI PURA PARA O BANCO
                // =====================================================

                usuario.setSenhaHash(
                                passwordEncoder.encode(
                                                request.getSenha()));

                usuario.setTipoUsuario(
                                "MOTORISTA");

                // =====================================================
                // CONTA AGUARDA CONFIRMAÇÃO DO E-MAIL
                // =====================================================

                usuario.setAtivo(
                                false);

                usuario.setBloqueado(
                                false);

                usuario.setTentativasLogin(
                                0);

                // =====================================================
                // 6. SALVAR USUÁRIO
                // =====================================================

                UsuarioAuth usuarioSalvo = usuarioAuthRepository.save(
                                usuario);

                // =====================================================
                // LISTA PARA CONTROLE DOS ARQUIVOS SALVOS
                // =====================================================

                List<String> arquivosSalvos = new ArrayList<>();

                try {

                        // =================================================
                        // 7. SALVAR CNH FRENTE
                        // =================================================

                        String cnhFrenteUrl = storageService.salvar(
                                        cnhFrente,
                                        usuarioSalvo.getId(),
                                        "cnh-frente");

                        arquivosSalvos.add(
                                        cnhFrenteUrl);

                        // =================================================
                        // 8. SALVAR CNH VERSO
                        // =================================================

                        String cnhVersoUrl = storageService.salvar(
                                        cnhVerso,
                                        usuarioSalvo.getId(),
                                        "cnh-verso");

                        arquivosSalvos.add(
                                        cnhVersoUrl);

                        // =================================================
                        // 9. SALVAR CURRÍCULO
                        // =================================================

                        String curriculoUrl = storageService.salvar(
                                        curriculo,
                                        usuarioSalvo.getId(),
                                        "curriculo");

                        arquivosSalvos.add(
                                        curriculoUrl);

                        // =================================================
                        // 10. SALVAR DOCUMENTO FRENTE
                        // =================================================

                        String documentoFrenteUrl = storageService.salvar(
                                        documentoFrente,
                                        usuarioSalvo.getId(),
                                        "documento-frente");

                        arquivosSalvos.add(
                                        documentoFrenteUrl);

                        // =================================================
                        // 11. SALVAR DOCUMENTO VERSO
                        // =================================================

                        String documentoVersoUrl = storageService.salvar(
                                        documentoVerso,
                                        usuarioSalvo.getId(),
                                        "documento-verso");

                        arquivosSalvos.add(
                                        documentoVersoUrl);

                        // =================================================
                        // 12. SALVAR FOTO DE PERFIL
                        // OPCIONAL
                        // =================================================

                        String fotoPerfilUrl = null;

                        if (fotoPerfil != null &&
                                        !fotoPerfil.isEmpty()) {

                                fotoPerfilUrl = storageService.salvar(
                                                fotoPerfil,
                                                usuarioSalvo.getId(),
                                                "foto-perfil");

                                arquivosSalvos.add(
                                                fotoPerfilUrl);
                        }

                        // =================================================
                        // 13. CRIAR PERFIL MOTORISTA
                        // =================================================

                        Motorista motorista = new Motorista();

                        // LIGA nexo_motoristas COM nexo_usuarios_auth

                        motorista.setUsuarioId(
                                        usuarioSalvo.getId());

                        motorista.setCpf(
                                        request.getCpf());

                        motorista.setCnh(
                                        request.getCnh());

                        motorista.setCategoriaCnh(
                                        request.getCategoriaCnh());

                        motorista.setValidadeCnh(
                                        request.getValidadeCnh());

                        motorista.setDataNascimento(
                                        request.getDataNascimento());

                        motorista.setTelefone(
                                        request.getTelefone());
                        motorista.setStatus(
                                        "PENDENTE");

                        // =================================================
                        // ENDEREÇO
                        // =================================================

                        motorista.setCep(
                                        request.getCep());

                        motorista.setLogradouro(
                                        request.getLogradouro());

                        motorista.setNumero(
                                        request.getNumero());

                        motorista.setComplemento(
                                        request.getComplemento());

                        motorista.setBairro(
                                        request.getBairro());

                        motorista.setCidade(
                                        request.getCidade());

                        motorista.setUf(
                                        request.getUf());

                        // =================================================
                        // REFERÊNCIAS DOS ARQUIVOS
                        // =================================================

                        motorista.setCnhFrenteUrl(
                                        cnhFrenteUrl);

                        motorista.setCnhVersoUrl(
                                        cnhVersoUrl);

                        motorista.setCurriculoUrl(
                                        curriculoUrl);

                        motorista.setDocumentoFrenteUrl(
                                        documentoFrenteUrl);

                        motorista.setDocumentoVersoUrl(
                                        documentoVersoUrl);

                        motorista.setFotoPerfilUrl(
                                        fotoPerfilUrl);

                        // =================================================
                        // DATAS
                        // =================================================

                        LocalDateTime agora = LocalDateTime.now();

                        motorista.setCriadoEm(
                                        agora);

                        motorista.setAtualizadoEm(
                                        agora);

                        // =================================================
                        // 14. SALVAR MOTORISTA
                        // =================================================

                        Motorista motoristaSalvo = motoristaRepository.save(
                                        motorista);

                        // =================================================
                        // 15. GERAR CÓDIGO DE VERIFICAÇÃO
                        // =================================================

                        String codigo = codigoVerificacaoService
                                        .gerarCodigo(
                                                        usuarioSalvo.getId());

                        // =================================================
                        // 16. ENVIAR CÓDIGO PELO BREVO
                        // =================================================

                        emailService
                                        .enviarCodigoVerificacao(
                                                        usuarioSalvo.getEmail(),
                                                        codigo);

                        // =================================================
                        // 17. RETORNAR MOTORISTA
                        // =================================================

                        return motoristaSalvo;

                } catch (RuntimeException erro) {

                        // =================================================
                        // LIMPEZA DOS ARQUIVOS EM CASO DE ERRO
                        // =================================================

                        for (String arquivo : arquivosSalvos) {

                                try {

                                        storageService.remover(
                                                        arquivo);

                                } catch (RuntimeException erroRemocao) {

                                        log.warn("Falha ao remover upload apos cadastro interrompido", erroRemocao);
                                }
                        }

                        throw erro;
                }
        }
}
