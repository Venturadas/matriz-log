package br.com.matrizlog.caminhao;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

/**
 * API REST de caminhões: cadastro, consulta, atualização e remoção.
 */
@RestController
@RequestMapping("/api/caminhoes")
public class CaminhaoController {

    private final CaminhaoRepository repository;

    public CaminhaoController(CaminhaoRepository repository) {
        this.repository = repository;
    }

    // GET /api/caminhoes?busca=termo -> lista todos ou filtra pelo termo
    @GetMapping
    public List<Caminhao> listar(@RequestParam(required = false) String busca) {
        if (busca == null || busca.isBlank()) {
            return repository.findAll();
        }
        String termo = busca.trim();
        String placa = termo.replace("-", ""); // permite buscar "ABC-1D23"
        return repository.findByPlacaContainingIgnoreCaseOrMarcaContainingIgnoreCaseOrModeloContainingIgnoreCaseOrMotoristaContainingIgnoreCaseOrEmpresaContainingIgnoreCase(
                placa, termo, termo, termo, termo);
    }

    // GET /api/caminhoes/{id}
    @GetMapping("/{id}")
    public Caminhao buscar(@PathVariable Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Caminhão não encontrado"));
    }

    // POST /api/caminhoes
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Caminhao cadastrar(@Valid @RequestBody Caminhao caminhao) {
        if (repository.existsByPlaca(caminhao.getPlaca())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Placa já cadastrada");
        }
        caminhao.setId(null); // ignora id enviado pelo cliente
        return repository.save(caminhao);
    }

    // PUT /api/caminhoes/{id}
    @PutMapping("/{id}")
    public Caminhao atualizar(@PathVariable Long id, @Valid @RequestBody Caminhao dados) {
        Caminhao atual = buscar(id);
        if (!atual.getPlaca().equals(dados.getPlaca()) && repository.existsByPlaca(dados.getPlaca())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Placa já cadastrada");
        }
        dados.setId(id);
        return repository.save(dados);
    }

    // DELETE /api/caminhoes/{id}
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void remover(@PathVariable Long id) {
        repository.delete(buscar(id));
    }
}
