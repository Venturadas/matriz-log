package br.com.matrizlog.caminhao;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

/**
 * Acesso ao banco. O Spring Data gera as consultas pelo nome dos métodos.
 */
public interface CaminhaoRepository extends JpaRepository<Caminhao, Long> {

    boolean existsByPlaca(String placa);

    // Pesquisa o termo em placa, marca, modelo, motorista ou empresa
    List<Caminhao> findByPlacaContainingIgnoreCaseOrMarcaContainingIgnoreCaseOrModeloContainingIgnoreCaseOrMotoristaContainingIgnoreCaseOrEmpresaContainingIgnoreCase(
            String placa, String marca, String modelo, String motorista, String empresa);
}
