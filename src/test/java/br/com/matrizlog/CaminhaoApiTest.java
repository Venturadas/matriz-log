package br.com.matrizlog;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Testes de integração da API usando o banco H2 do perfil dev.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("dev")
class CaminhaoApiTest {

    @Autowired
    MockMvc mvc;

    String json = """
            {"placa":"abc-1d23","marca":"Volvo","modelo":"FH 460","eixos":6,
             "motorista":"Teste","empresa":"Matriz Log","bloqueado":false,"documentacaoOk":true}
            """;

    @Test
    void crudCompleto() throws Exception {
        // CREATE (placa é normalizada para ABC1D23)
        String resposta = mvc.perform(post("/api/caminhoes").contentType(MediaType.APPLICATION_JSON).content(json))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.placa").value("ABC1D23"))
                .andReturn().getResponse().getContentAsString();
        String id = resposta.replaceAll(".*\"id\":(\\d+).*", "$1");

        // Placa duplicada
        mvc.perform(post("/api/caminhoes").contentType(MediaType.APPLICATION_JSON).content(json))
                .andExpect(status().isConflict());

        // READ por busca
        mvc.perform(get("/api/caminhoes").param("busca", "abc-1d"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].placa").value("ABC1D23"));

        // UPDATE
        mvc.perform(put("/api/caminhoes/" + id).contentType(MediaType.APPLICATION_JSON)
                        .content(json.replace("\"bloqueado\":false", "\"bloqueado\":true")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.bloqueado").value(true));

        // DELETE
        mvc.perform(delete("/api/caminhoes/" + id)).andExpect(status().isNoContent());
        mvc.perform(get("/api/caminhoes/" + id)).andExpect(status().isNotFound());
    }

    @Test
    void validaCamposObrigatorios() throws Exception {
        mvc.perform(post("/api/caminhoes").contentType(MediaType.APPLICATION_JSON).content("{\"placa\":\"XX\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.placa").exists())
                .andExpect(jsonPath("$.campos.motorista").exists());
    }
}
