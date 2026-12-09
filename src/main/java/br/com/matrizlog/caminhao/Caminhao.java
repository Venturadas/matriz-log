package br.com.matrizlog.caminhao;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.time.LocalDate;

/**
 * Representa um caminhão da frota (tabela "caminhoes").
 * As anotações de validação são checadas pelo @Valid no controller.
 */
@Entity
@Table(name = "caminhoes")
public class Caminhao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Informe a placa")
    @Pattern(regexp = "^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$", message = "Placa inválida (ex.: ABC1234 ou ABC1D23)")
    @Column(unique = true, nullable = false, length = 7)
    private String placa;

    @NotBlank(message = "Informe o modelo")
    private String modelo;

    @NotBlank(message = "Informe a marca")
    private String marca;

    private Integer ano;
    private String cor;

    @NotNull(message = "Informe os eixos")
    @Min(value = 2, message = "Mínimo 2 eixos")
    private Integer eixos;

    @PositiveOrZero(message = "KM não pode ser negativo")
    private Long km;

    @NotBlank(message = "Informe o motorista")
    private String motorista;

    @NotBlank(message = "Informe a empresa")
    private String empresa;

    private String tipoCarga;
    private LocalDate licenciamento;   // data de vencimento do licenciamento
    private boolean documentacaoOk;    // CRLV, ANTT e seguro em dia
    private boolean bloqueado;
    private String observacoes;

    // Getters e setters usados pelo JPA e pelo Jackson (JSON)

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getPlaca() { return placa; }
    // Salva sempre no formato ABC1D23, sem hífen e em maiúsculas
    public void setPlaca(String placa) { this.placa = placa == null ? null : placa.replace("-", "").trim().toUpperCase(); }
    public String getModelo() { return modelo; }
    public void setModelo(String modelo) { this.modelo = modelo; }
    public String getMarca() { return marca; }
    public void setMarca(String marca) { this.marca = marca; }
    public Integer getAno() { return ano; }
    public void setAno(Integer ano) { this.ano = ano; }
    public String getCor() { return cor; }
    public void setCor(String cor) { this.cor = cor; }
    public Integer getEixos() { return eixos; }
    public void setEixos(Integer eixos) { this.eixos = eixos; }
    public Long getKm() { return km; }
    public void setKm(Long km) { this.km = km; }
    public String getMotorista() { return motorista; }
    public void setMotorista(String motorista) { this.motorista = motorista; }
    public String getEmpresa() { return empresa; }
    public void setEmpresa(String empresa) { this.empresa = empresa; }
    public String getTipoCarga() { return tipoCarga; }
    public void setTipoCarga(String tipoCarga) { this.tipoCarga = tipoCarga; }
    public LocalDate getLicenciamento() { return licenciamento; }
    public void setLicenciamento(LocalDate licenciamento) { this.licenciamento = licenciamento; }
    public boolean isDocumentacaoOk() { return documentacaoOk; }
    public void setDocumentacaoOk(boolean documentacaoOk) { this.documentacaoOk = documentacaoOk; }
    public boolean isBloqueado() { return bloqueado; }
    public void setBloqueado(boolean bloqueado) { this.bloqueado = bloqueado; }
    public String getObservacoes() { return observacoes; }
    public void setObservacoes(String observacoes) { this.observacoes = observacoes; }
}
