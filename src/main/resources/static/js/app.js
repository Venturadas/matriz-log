// Matriz Log - frontend do painel (consome a API /api/caminhoes)

const API = "/api/caminhoes";

let caminhoes = [];        // lista atual exibida
let selecionadoId = null;  // caminhão aberto na ficha
let editandoId = null;     // null = cadastro novo; número = edição

// Atalho para document.getElementById
const $ = (id) => document.getElementById(id);

// --- API ---

// fetch com JSON; lança o corpo do erro quando a resposta não é 2xx
async function api(url, opcoes = {}) {
  const resposta = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...opcoes,
  });
  if (resposta.status === 204) return null;          // DELETE responde sem corpo
  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok) throw dados;                     // JSON de erro do ErroHandler
  return dados;
}

// Carrega a lista, filtrando pelo termo se houver
async function carregar(busca = "") {
  mostrarEsqueleto();
  try {
    const url = busca ? `${API}?busca=${encodeURIComponent(busca)}` : API;
    caminhoes = await api(url);
    caminhoes.sort((a, b) => a.placa.localeCompare(b.placa));
    renderLista();
    renderContadores();
  } catch {
    $("lista").innerHTML = `<li class="lista-vazia">Não foi possível conectar à API.</li>`;
  }
}

// --- Utilitários ---

// Escapa texto antes de inserir no HTML (evita XSS)
function esc(texto) {
  return String(texto ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// ABC1D23 -> ABC-1D23
const formatarPlaca = (p) => (p ? `${p.slice(0, 3)}-${p.slice(3)}` : "");

const formatarData = (d) => (d ? new Date(d + "T00:00").toLocaleDateString("pt-BR") : "—");

const formatarNumero = (n) => (n == null ? "—" : Number(n).toLocaleString("pt-BR"));

// Classifica o licenciamento: vencido, vence em até 30 dias ou em dia
function situacaoLicenciamento(data) {
  if (!data) return { classe: "tag-alerta", texto: "Licenciamento não informado" };
  const dias = Math.ceil((new Date(data + "T00:00") - new Date().setHours(0, 0, 0, 0)) / 86400000);
  if (dias < 0) return { classe: "tag-perigo", texto: "Licenciamento vencido" };
  if (dias <= 30) return { classe: "tag-alerta", texto: `Licenciamento vence em ${dias} dia(s)` };
  return { classe: "tag-ok", texto: "Licenciamento em dia" };
}

// Status resumido exibido na lista
function statusResumo(c) {
  if (c.bloqueado) return `<span class="tag tag-perigo">Bloqueado</span>`;
  const lic = situacaoLicenciamento(c.licenciamento);
  if (lic.classe !== "tag-ok") return `<span class="tag ${lic.classe}">${lic.classe === "tag-perigo" ? "Vencido" : "Atenção"}</span>`;
  return `<span class="tag tag-ok">Liberado</span>`;
}

const htmlPlaca = (placa, grande = false) =>
  `<span class="placa ${grande ? "placa-grande" : ""}"><i>BRASIL</i><b>${esc(formatarPlaca(placa))}</b></span>`;

// --- Renderização ---

function mostrarEsqueleto() {
  $("lista").innerHTML = '<li class="esqueleto"></li>'.repeat(4);
}

// Totais calculados sobre a lista atual
function renderContadores() {
  const bloqueados = caminhoes.filter((c) => c.bloqueado).length;
  const vencidos = caminhoes.filter((c) => situacaoLicenciamento(c.licenciamento).classe === "tag-perigo").length;
  $("contadores").innerHTML = `
    <span><b>${caminhoes.length}</b>encontrado(s)</span>
    <span><b>${bloqueados}</b>bloqueado(s)</span>
    <span><b>${vencidos}</b>licenciamento vencido</span>`;
}

function renderLista() {
  if (caminhoes.length === 0) {
    $("lista").innerHTML = `<li class="lista-vazia">Nenhum caminhão encontrado.<br>Tente outra placa ou cadastre um novo.</li>`;
    return;
  }
  $("lista").innerHTML = caminhoes.map((c, i) => `
    <li>
      <button class="item ${c.id === selecionadoId ? "ativo" : ""}" data-id="${c.id}" style="animation-delay:${i * 40}ms">
        ${htmlPlaca(c.placa)}
        <span class="item-info">
          <strong>${esc(c.marca)} ${esc(c.modelo)}</strong>
          <span>${esc(c.motorista)} · ${esc(c.empresa)}</span>
        </span>
        ${statusResumo(c)}
      </button>
    </li>`).join("");
}

// Ficha completa do caminhão selecionado
function renderFicha(c) {
  const lic = situacaoLicenciamento(c.licenciamento);
  $("ficha").innerHTML = `
    <div class="ficha-topo">
      ${htmlPlaca(c.placa, true)}
      <div class="ficha-titulo">
        <h2>${esc(c.marca)} ${esc(c.modelo)}</h2>
        <p>${esc(c.empresa)}</p>
      </div>
    </div>

    <div class="ficha-tags">
      <span class="tag ${c.bloqueado ? "tag-perigo" : "tag-ok"}">${c.bloqueado ? "Bloqueado" : "Liberado para rodar"}</span>
      <span class="tag ${lic.classe}">${lic.texto}</span>
      <span class="tag ${c.documentacaoOk ? "tag-ok" : "tag-alerta"}">${c.documentacaoOk ? "Documentação em dia" : "Documentação pendente"}</span>
    </div>

    <section class="ficha-grupo">
      <h3>Veículo</h3>
      <dl class="dados">
        ${dado("Marca", c.marca)}
        ${dado("Modelo", c.modelo)}
        ${dado("Ano", c.ano, true)}
        ${dado("Cor", c.cor)}
        ${dado("Eixos", c.eixos, true)}
        ${dado("KM rodados", formatarNumero(c.km), true)}
      </dl>
    </section>

    <section class="ficha-grupo">
      <h3>Operação</h3>
      <dl class="dados">
        ${dado("Motorista", c.motorista)}
        ${dado("Empresa", c.empresa)}
        ${dado("Tipo de carga", c.tipoCarga)}
        ${dado("Licenciamento vence em", formatarData(c.licenciamento), true)}
      </dl>
      ${c.observacoes ? `<p class="obs">${esc(c.observacoes)}</p>` : ""}
    </section>

    <div class="ficha-acoes">
      <button class="btn btn-primario" id="btnEditar">
        <svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg> Editar
      </button>
      <button class="btn btn-fantasma" id="btnRemover">
        <svg viewBox="0 0 24 24"><path d="M5 7h14M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg> Remover
      </button>
    </div>`;

  $("btnEditar").onclick = () => abrirFormulario(c);
  $("btnRemover").onclick = () => pedirRemocao(c);
}

function dado(rotulo, valor, numero = false) {
  return `<div class="dado"><dt>${rotulo}</dt><dd class="${numero ? "num" : ""}">${esc(valor ?? "—") || "—"}</dd></div>`;
}

function fichaVazia() {
  $("ficha").innerHTML = `
    <div class="vazio">
      <div class="vazio-placa"><span>BRASIL</span><b>___ ____</b></div>
      <p>Selecione um caminhão na lista para ver a ficha completa.</p>
    </div>`;
}

// Marca o item na lista e abre a ficha
function selecionar(id) {
  selecionadoId = id;
  const c = caminhoes.find((x) => x.id === id);
  if (!c) return fichaVazia();
  renderLista();
  renderFicha(c);
  if (window.innerWidth <= 900) $("ficha").scrollIntoView({ behavior: "smooth" });
}

// --- Formulário de cadastro e edição ---

// Sem parâmetro abre um cadastro novo; com caminhão, abre em modo edição
function abrirFormulario(c = null) {
  editandoId = c ? c.id : null;
  const form = $("form");
  form.reset();
  limparErros();
  $("formTitulo").textContent = c ? `Editar ${formatarPlaca(c.placa)}` : "Cadastrar caminhão";

  if (c) {
    for (const campo of form.elements) {
      if (!campo.name) continue;
      if (campo.type === "checkbox") campo.checked = c[campo.name];
      else campo.value = c[campo.name] ?? "";
    }
  }
  $("modalForm").showModal();
  $("placa").focus();
}

// Monta o objeto enviado para a API a partir do formulário
function lerFormulario() {
  const f = $("form").elements;
  const numero = (v) => (v === "" ? null : Number(v));
  const texto = (v) => (v.trim() === "" ? null : v.trim());
  return {
    placa: f.placa.value.replace(/[^A-Za-z0-9]/g, "").toUpperCase(),
    marca: f.marca.value.trim(),
    modelo: f.modelo.value.trim(),
    ano: numero(f.ano.value),
    cor: texto(f.cor.value),
    eixos: numero(f.eixos.value),
    km: numero(f.km.value),
    tipoCarga: texto(f.tipoCarga.value),
    motorista: f.motorista.value.trim(),
    empresa: f.empresa.value.trim(),
    licenciamento: f.licenciamento.value || null,
    documentacaoOk: f.documentacaoOk.checked,
    bloqueado: f.bloqueado.checked,
    observacoes: texto(f.observacoes.value),
  };
}

function limparErros() {
  document.querySelectorAll(".campo").forEach((el) => {
    el.classList.remove("invalido");
    const small = el.querySelector("small");
    if (small) small.textContent = "";
  });
  $("erroGeral").textContent = "";
}

// Mostra a mensagem de erro embaixo de cada campo inválido
function mostrarErros(erro) {
  const campos = erro.campos || {};
  // 409 (placa duplicada) vem sem a lista de campos
  if (erro.mensagem === "Placa já cadastrada") campos.placa = erro.mensagem;

  for (const [nome, msg] of Object.entries(campos)) {
    const input = $("form").elements[nome];
    const campo = input?.closest(".campo");
    if (campo) {
      campo.classList.add("invalido");
      campo.querySelector("small").textContent = msg;
    }
  }
  $("erroGeral").textContent = erro.mensagem || "Não foi possível salvar.";
}

// POST para cadastro novo, PUT para edição
async function salvar(evento) {
  evento.preventDefault();
  limparErros();
  const btn = $("btnSalvar");
  btn.disabled = true;

  try {
    const corpo = JSON.stringify(lerFormulario());
    const salvo = editandoId
      ? await api(`${API}/${editandoId}`, { method: "PUT", body: corpo })
      : await api(API, { method: "POST", body: corpo });

    $("modalForm").close();
    aviso(editandoId ? "Cadastro atualizado." : "Caminhão cadastrado.");
    $("busca").value = "";
    await carregar();
    selecionar(salvo.id);
  } catch (erro) {
    mostrarErros(erro);
  } finally {
    btn.disabled = false;
  }
}

// --- Remoção ---

// Abre a confirmação antes de remover
function pedirRemocao(c) {
  $("placaRemover").textContent = formatarPlaca(c.placa);
  $("btnConfirmarRemover").onclick = () => remover(c.id);
  $("modalRemover").showModal();
}

async function remover(id) {
  try {
    await api(`${API}/${id}`, { method: "DELETE" });
    $("modalRemover").close();
    selecionadoId = null;
    fichaVazia();
    aviso("Caminhão removido.");
    carregar($("busca").value.trim());
  } catch (erro) {
    $("modalRemover").close();
    aviso(erro.mensagem || "Erro ao remover.", true);
  }
}

// --- Aviso ---

let timerAviso;
function aviso(texto, erro = false) {
  const el = $("aviso");
  el.textContent = texto;
  el.className = `aviso visivel ${erro ? "erro" : ""}`;
  clearTimeout(timerAviso);
  timerAviso = setTimeout(() => (el.className = "aviso"), 2800);
}

// --- Eventos ---

// Busca enquanto digita, com espera de 300ms
let timerBusca;
$("busca").addEventListener("input", (e) => {
  clearTimeout(timerBusca);
  timerBusca = setTimeout(() => carregar(e.target.value.trim()), 300);
});

// Tecla "/" foca a busca
document.addEventListener("keydown", (e) => {
  if (e.key === "/" && !document.querySelector("dialog[open]") && document.activeElement.tagName !== "INPUT") {
    e.preventDefault();
    $("busca").focus();
  }
});

// Clique em um item da lista
$("lista").addEventListener("click", (e) => {
  const item = e.target.closest(".item");
  if (item) selecionar(Number(item.dataset.id));
});

$("btnNovo").onclick = () => abrirFormulario();
$("form").addEventListener("submit", salvar);

// Botões de fechar dos modais
document.querySelectorAll("[data-fechar]").forEach((b) =>
  b.addEventListener("click", () => b.closest("dialog").close()));

carregar();
