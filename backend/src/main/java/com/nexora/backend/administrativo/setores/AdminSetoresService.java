
package com.nexora.backend.administrativo.setores;

import com.nexora.backend.setores.Setor;
import com.nexora.backend.setores.SetorRepository;

import com.nexora.backend.autenticacao.model.UsuarioAuth;
import com.nexora.backend.autenticacao.repository.UsuarioAuthRepository;

import com.nexora.backend.operacional.ComunicacaoSetorRepository;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class AdminSetoresService {

    private final SetorRepository setorRepository;

    private final UsuarioAuthRepository usuarioRepository;

    private final ComunicacaoSetorRepository comunicacaoRepository;

    // =========================================================
    // CONSTRUTOR
    // =========================================================

    public AdminSetoresService(
            SetorRepository setorRepository,
            UsuarioAuthRepository usuarioRepository,
            ComunicacaoSetorRepository comunicacaoRepository
    ) {

        this.setorRepository = setorRepository;
        this.usuarioRepository = usuarioRepository;
        this.comunicacaoRepository = comunicacaoRepository;
    }

    // =========================================================
    // LISTAR FUNCIONÁRIOS DOS SETORES
    // =========================================================

    @Transactional(readOnly = true)
    public List<AdminSetorResponse> listarTodos() {

        List<Setor> setores = setorRepository.findAll();

        List<Long> usuarioIds = setores.stream()
                .map(setor -> setor.getUsuarioId())
                .filter(Objects::nonNull)
                .distinct()
                .toList();

        Map<Long, UsuarioAuth> usuarios =
                usuarioRepository.findAllById(usuarioIds)
                        .stream()
                        .collect(
                                Collectors.toMap(
                                        usuario -> usuario.getId(),
                                        Function.identity()
                                )
                        );

        return setores.stream()
                .map(setor -> AdminSetorResponse.from(
                        setor,
                        usuarios.get(setor.getUsuarioId())
                ))
                .toList();
    }

    // =========================================================
    // BUSCAR VÍNCULO DE SETOR POR ID
    // =========================================================

    @Transactional(readOnly = true)
    public AdminSetorResponse buscarPorId(Long id) {

        Setor setor = setorRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Registro de setor não encontrado."
                        )
                );

        UsuarioAuth usuario = setor.getUsuarioId() == null
                ? null
                : usuarioRepository.findById(
                        setor.getUsuarioId()
                ).orElse(null);

        return AdminSetorResponse.from(setor, usuario);
    }

    // =========================================================
    // LISTAR COMUNICAÇÕES ENTRE SETORES
    // =========================================================

    @Transactional(readOnly = true)
    public List<AdminSetorResponse.Comunicacao>
    listarComunicacoes() {

        return comunicacaoRepository
                .findAll(
                        Sort.by(
                                Sort.Direction.DESC,
                                "criadoEm"
                        )
                )
                .stream()
                .map(AdminSetorResponse.Comunicacao::from)
                .toList();
    }
}
