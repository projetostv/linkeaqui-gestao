/* ============================================================
   PAINEL DO DONO — gestão da loja (gestao.html, sem link público)
   - Com banco configurado (js/config-banco.js): login Supabase
     Auth, dados nas tabelas pedidos_*, dono só vê a loja dele,
     admin (Tony) vê/cria todas.
   - Sem banco: MODO DEMO LOCAL — edita os dados do js/loja.js e
     salva só neste aparelho; pedidos feitos no site neste
     aparelho aparecem aqui e o status pode ser mudado.
   ============================================================ */
"use strict";

const $ = (s, el) => (el || document).querySelector(s);
const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
const moeda = v => Number(v || 0).toLocaleString("pt-BR",
  { style: "currency", currency: "BRL" });
const esc = t => String(t == null ? "" : t).replace(/[&<>"']/g, c =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const clone = o => JSON.parse(JSON.stringify(o));
const B = BancoPedidos;

/* Ícones sólidos minimalistas (mesmo estilo/tamanho, currentColor) */
const ICONES = {
  recibo: "M7 2h10a1 1 0 0 1 1 1v18l-2.5-1.6L13 21l-2.5-1.6L8 21l-2.5-1.6L3 21V3a1 1 0 0 1 1-1h3zm2 5v2h6V7H9zm0 4v2h6v-2H9zm0 4v2h4v-2H9z",
  cardapio: "M5 2h14a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zm3 4v3h8V6H8zm0 6v2h8v-2H8zm0 5v2h5v-2H8z",
  loja: "M4 4h16l-1.2 5.2a3.4 3.4 0 0 1-6.6.7 3.4 3.4 0 0 1-6.6-.7L4 4zm1.5 8.6A3.4 3.4 0 0 0 12 13a3.4 3.4 0 0 0 6.5-.4V21a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1v-8.4zm4.5 6.4h4v-4h-4v4z",
  atualizar: "M12 5a7 7 0 1 1-6.32 4H3.2A9.5 9.5 0 1 0 12 2.5V6L8.8 2.8A1 1 0 0 0 7.4 4.2L9.2 8A1 1 0 0 0 10.8 8.4L12 7.2V5z",
  pessoa: "M12 12a5 5 0 1 1 0-10 5 5 0 0 1 0 10zm0 2c4.4 0 8 2.2 8 5v1a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-1c0-2.8 3.6-5 8-5z",
  entrega: "M3 6h11v9H3V6zm11 3h4l3 3v3h-7V9zM7 20a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5zm11 0a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z",
  alerta: "M12 3 22 20H2L12 3zm-1 6v5h2V9h-2zm0 7v2h2v-2h-2z",
  nota: "M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm8 1.5V8h4.5L14 3.5zM8 12v2h8v-2H8zm0 4v2h6v-2H8z",
  conversa: "M4 3h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H9l-5 4V5a2 2 0 0 1 2-2zm3 5v2h10V8H7zm0 4v2h7v-2H7z",
  cima: "M12 4l7 8h-4v8h-6v-8H5l7-8z",
  baixo: "M12 20l-7-8h4V4h6v8h4l-7 8z",
  direita: "M4 11h11.2l-4.6-4.6L12 5l7 7-7 7-1.4-1.4L15.2 13H4v-2z",
  busca: "M10 2a8 8 0 1 0 4.9 14.3l4.4 4.4a1.4 1.4 0 0 0 2-2l-4.4-4.4A8 8 0 0 0 10 2zm0 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10z",
  balcao: "M4 3h16a1 1 0 0 1 1 1v4H3V4a1 1 0 0 1 1-1zm-1 7h18v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9zm6 3v5h6v-5H9z",
  inicio: "M12 3l9 8h-3v9a1 1 0 0 1-1 1h-4v-6h-2v6H7a1 1 0 0 1-1-1v-9H3l9-8z",
  copiar: "M8 3h11a1 1 0 0 1 1 1v11h-3V6H8V3zM5 7h11a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1zm2 3v8h7v-8H7z",
  olho: "M12 5c5 0 9.3 3 11 7-1.7 4-6 7-11 7S2.7 16 1 12c1.7-4 6-7 11-7zm0 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm0 2.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3z",
  calendario: "M7 2v3H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2V2h-3v3h-4V2H7zm-1 8h12v9H6v-9zm3 3v3h3v-3H9z",
  paleta: "M12 2a10 10 0 1 0 0 20 2.5 2.5 0 0 0 1.8-4.2c-.7-.8-.2-2.3.9-2.3H18a4 4 0 0 0 4-4c0-5.2-4.5-9.5-10-9.5zM7.5 10A1.8 1.8 0 1 1 7.5 6.4 1.8 1.8 0 0 1 7.5 10zm4-4A1.8 1.8 0 1 1 11.5 2.4 1.8 1.8 0 0 1 11.5 6zm5 2.4A1.8 1.8 0 1 1 16.5 4.8a1.8 1.8 0 0 1 0 3.6z",
  grafico: "M3 3h2v16h16v2H3V3zm4 11 4-5 3 3 5-6 1.6 1.2-6.6 7.8-3-3-2.4 3L7 14z",
  check: "M9.5 16.2 5.3 12l-1.8 1.8 6 6L21 8.3 19.2 6.5l-9.7 9.7z"
};
function icone(nome) {
  return '<svg class="g-icone" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill-rule="evenodd" d="' +
    ICONES[nome] + '"/></svg> ';
}

const estado = {
  modo: B.configurado() ? "banco" : "demo",
  usuario: null,          // usuário Supabase Auth
  papel: "dono",          // "admin" | "dono" (demo = admin, pra testar tudo)
  lojas: [],              // [{slug, nome, _id?}]
  loja: null,             // loja atual no formato do modelo (igual loja.js)
  pedidos: [],
  aba: "inicio",
  filtroPedidos: "todos", buscaPedidos: "",
  excluidos: { categorias: [], itens: [] } // ids do banco pra apagar ao salvar
};

let avisoTimer = null;
function avisar(texto) {
  const el = $("#aviso");
  el.textContent = texto; el.hidden = false;
  clearTimeout(avisoTimer);
  avisoTimer = setTimeout(() => { el.hidden = true; }, 3200);
}
function fotoDaLoja(caminho) {
  if (!caminho) return "";
  if (/^(https?:|data:|blob:)/.test(caminho)) return caminho;
  const slug = estado.loja && estado.loja.slug;
  return slug ? "https://projetostv.github.io/" + slug + "/" +
    caminho.replace(/^\//, "") : caminho;
}
function aplicarCores(loja) {
  const r = document.documentElement.style;
  const c = (loja && loja.cores) || {};
  if (c.fundo) r.setProperty("--fundo", c.fundo);
  if (c.superficie) r.setProperty("--superficie", c.superficie);
  if (c.primaria) r.setProperty("--primaria", c.primaria);
  if (c.secundaria) r.setProperty("--secundaria", c.secundaria);
  if (c.creme) r.setProperty("--creme", c.creme);
  if (c.textoSuave) r.setProperty("--texto-suave", c.textoSuave);
}

/* ---------- loja em branco (criar loja nova) ---------- */
function lojaNova(nome, slug) {
  return {
    demo: true, demoWhatsapp: LOJA.demoWhatsapp || "",
    slug, nome, slogan: "", logo: "", fotoCapa: "",
    instagram: "", instagramUrl: "",
    cores: clone(LOJA.cores || {}),
    whatsapp: "", whatsappTexto: "", endereco: "",
    horarioTexto: "", horarios: B.horariosPadrao(LOJA),
    diasAbertos: [0, 2, 3, 4, 5, 6], horaAbre: 18, horaFecha: 23,
    aceitarForaDoHorario: false, fechadaManual: false,
    pedidoMinimo: 0, taxaEntrega: 0, bairrosEntrega: [],
    tempoEntregaTexto: "",
    pixOnline: false, taxaServicoPix: 1.00,
    pagamentos: [
      { id: "pix", nome: "Pix", detalhe: "Pagamento na confirmação do pedido" },
      { id: "dinheiro", nome: "Dinheiro", detalhe: "Pagamento na entrega", pedeTroco: true }
    ],
    creditoModelo: "Feito por projetostv",
    categorias: [{ id: "cardapio", nome: "Cardápio", tipo: "simples", itens: [] }]
  };
}

/* ---------- demo local ---------- */
function carregarLojaDemo(slug) {
  const salva = B.lojaDemoSalva(slug);
  if (salva && salva.categorias) return salva;
  if (slug === LOJA.slug) return clone(LOJA);
  return lojaNova(slug, slug);
}
function pedidosDemo(slug) {
  return B.lerJSON(B.chavePedidos(slug), []).map(p => ({
    numero: p.numero, data: p.data,
    status: B.STATUS[Math.min(p.status || 0, 4)].id,
    cliente: p.nome || "", whats: p.whats || "",
    itens: p.itens || [], subtotal: p.subtotal, taxa: p.taxa,
    taxaServico: p.taxaServico || 0, total: p.total,
    entrega: p.entrega, endereco: p.endereco || "",
    bairro: p.bairro || "", taxaACombinar: !!p.taxaACombinar,
    pagamento: p.pagamento || "", troco: p.troco || "",
    pagamentoStatus: p.pagamentoStatus || "",
    obsGeral: p.obsGeral || "", _local: p
  }));
}
function salvarStatusDemo(slug, numero, statusId) {
  const pedidos = B.lerJSON(B.chavePedidos(slug), []);
  const idx = B.STATUS.findIndex(s => s.id === statusId);
  pedidos.forEach(p => { if (p.numero === numero) p.status = idx; });
  B.gravarJSON(B.chavePedidos(slug), pedidos);
}

/* ---------- banco ---------- */
async function carregarLojasBanco(sb) {
  const { data: vinculos, error } = await sb.from("pedidos_loja_usuarios")
    .select("loja_id, papel").eq("user_id", estado.usuario.id);
  if (error) throw error;
  const ehAdmin = (vinculos || []).some(v => v.papel === "admin");
  estado.papel = ehAdmin ? "admin" : "dono";
  const montarConsulta = colunas => {
    let q = sb.from("pedidos_lojas").select(colunas).eq("ativa", true);
    if (!ehAdmin) q = q.in("id", (vinculos || []).map(v => v.loja_id).filter(Boolean));
    return q.order("nome");
  };
  let { data, error: erro2 } = await montarConsulta(
    "id, slug, nome, segmento, status_assinatura, proxima_cobranca, controle_manual");
  if (erro2) { // SQL 04 ainda não rodado: segue sem o campo manual
    ({ data, error: erro2 } = await montarConsulta(
      "id, slug, nome, segmento, status_assinatura, proxima_cobranca"));
  }
  if (!ehAdmin && !(vinculos || []).some(v => v.loja_id)) return [];
  if (erro2) throw erro2;
  return (data || []).map(l => ({ _id: l.id, slug: l.slug, nome: l.nome, segmento: l.segmento || "", statusAssinatura: l.status_assinatura || "ativa", proximaCobranca: l.proxima_cobranca || null, controleManual: l.controle_manual || null }));
}
async function carregarPedidosBanco(sb, lojaId) {
  const { data, error } = await sb.from("pedidos_pedidos")
    .select("*").eq("loja_id", lojaId)
    .order("id", { ascending: false }).limit(200);
  if (error) throw error;
  return (data || []).map(p => ({
    numero: p.id, data: p.created_at, status: p.status,
    cliente: p.cliente_nome || "", whats: p.cliente_whatsapp || "",
    itens: p.itens || [], subtotal: Number(p.subtotal), taxa: Number(p.taxa),
    taxaServico: Number(p.taxa_servico || 0),
    total: Number(p.total), entrega: p.entrega, endereco: p.endereco || "",
    bairro: p.bairro || "", taxaACombinar: !!p.taxa_a_combinar,
    pagamento: p.pagamento || "", troco: p.troco || "",
    pagamentoStatus: p.pagamento_status || "",
    obsGeral: p.observacao || ""
  }));
}

/* ---------- troca de loja / abas ---------- */
async function abrirLoja(slug) {
  estado.excluidos = { categorias: [], itens: [] };
  if (estado.modo === "demo") {
    estado.loja = carregarLojaDemo(slug);
    estado.pedidos = pedidosDemo(slug);
  } else {
    const sb = B.supabase();
    estado.loja = await B.buscarLojaBanco(sb, slug);
    estado.pedidos = await carregarPedidosBanco(sb, estado.loja._id);
  }
  aplicarCores(estado.loja);
  $("#g-loja-nome").textContent = estado.loja.nome +
    (estado.modo === "demo" ? " • demonstração local" : "");
  const seletor = $("#g-seletor-loja");
  seletor.value = slug;
  atualizarBadgePedidos();
  ligarAvisoPedidosNovos();
  desenharCaixa();
  desenharAba();
  desenharAvisoAssinatura();
  if (estado.modo === "banco" && estado.papel !== "admin" &&
      estado.loja.statusAssinatura === "pausada") {
    $("#g-pausada-nome").textContent = estado.loja.nome;
    mostrarTela("pausada");
  }
}

/* ---------- aviso de pedido novo: confere a cada 20s e apita ---------- */
let ultimoPedidoVisto = null, timerPedidosNovos = null;
function apitarPedidoNovo() {
  try {
    const ctx = apitarPedidoNovo.ctx ||
      (apitarPedidoNovo.ctx = new (window.AudioContext || window.webkitAudioContext)());
    if (ctx.state === "suspended") ctx.resume();
    [0, 0.35, 0.7].forEach(atraso => {
      const osc = ctx.createOscillator(), ganho = ctx.createGain();
      osc.frequency.value = 880; osc.type = "sine";
      ganho.gain.setValueAtTime(0.0001, ctx.currentTime + atraso);
      ganho.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + atraso + 0.03);
      ganho.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + atraso + 0.28);
      osc.connect(ganho).connect(ctx.destination);
      osc.start(ctx.currentTime + atraso);
      osc.stop(ctx.currentTime + atraso + 0.3);
    });
  } catch (e) { /* sem som neste aparelho */ }
  document.title = "🔔 Pedido novo! — LinkeAqui";
  setTimeout(() => { document.title = "Gestão LinkeAqui"; }, 8000);
}
async function conferirPedidosNovos() {
  if (estado.modo !== "banco" || !estado.loja || !estado.loja._id) return;
  try {
    const pedidos = await carregarPedidosBanco(B.supabase(), estado.loja._id);
    const maior = pedidos.reduce((m, p) => Math.max(m, p.numero || 0), 0);
    if (ultimoPedidoVisto !== null && maior > ultimoPedidoVisto) {
      estado.pedidos = pedidos;
      atualizarBadgePedidos();
      if (estado.aba === "pedidos" || estado.aba === "inicio") desenharAba();
      apitarPedidoNovo();
    }
    ultimoPedidoVisto = maior;
  } catch (e) { /* tenta de novo no próximo ciclo */ }
}
function ligarAvisoPedidosNovos() {
  ultimoPedidoVisto = estado.pedidos.reduce((m, p) => Math.max(m, p.numero || 0), 0);
  if (timerPedidosNovos) return;
  timerPedidosNovos = setInterval(conferirPedidosNovos, 20000);
}

function desenharSeletor() {
  const seletor = $("#g-seletor-loja");
  seletor.innerHTML = estado.lojas.map(l =>
    '<option value="' + esc(l.slug) + '">' + esc(l.nome) + "</option>").join("");
  $("#g-loja-linha").hidden = estado.lojas.length < 2 && estado.papel !== "admin";
  $("#g-nova-loja").hidden = estado.papel !== "admin";
  const btnLojas = $("#g-aba-lojas-btn");
  if (btnLojas) btnLojas.hidden = estado.papel !== "admin";
}
function desenharAba() {
  $$(".g-aba").forEach(b => b.classList.toggle("ativa", b.dataset.aba === estado.aba));
  if (estado.aba === "lojas" && estado.papel !== "admin") estado.aba = "inicio";
  ["inicio", "pedidos", "cardapio", "layout", "vendas", "loja", "lojas"].forEach(aba => {
    $("#g-aba-" + aba).hidden = aba !== estado.aba;
  });
  if (!estado.loja) return;
  if (estado.aba === "inicio") desenharInicio();
  if (estado.aba === "pedidos") desenharPedidos();
  if (estado.aba === "cardapio") desenharCardapio();
  if (estado.aba === "layout") desenharLayout();
  if (estado.aba === "vendas") desenharVendas();
  if (estado.aba === "loja") desenharLoja();
  if (estado.aba === "lojas") desenharLojasAdmin();
}

function atualizarBadgePedidos() {
  const novos = estado.pedidos.filter(p => p.status === "recebido").length;
  const badge = $("#g-badge-pedidos");
  badge.textContent = novos;
  badge.hidden = !novos;
}

/* ---------- caixa (frente de caixa, salvo neste aparelho) ---------- */
const chaveCaixa = slug => "linkeaqui-caixa-" + slug;
function lerCaixa() {
  if (!estado.loja) return { aberto: false };
  return B.lerJSON(chaveCaixa(estado.loja.slug), { aberto: false });
}
function desenharCaixa() {
  const caixa = lerCaixa();
  $("#g-caixa").classList.toggle("aberto", !!caixa.aberto);
  $("#g-caixa-status").textContent = caixa.aberto
    ? "Aberto • " + moeda(caixa.valorInicial) : "Fechado";
  $("#g-caixa-acao").textContent = caixa.aberto ? "Fechar" : "Abrir";
}
function ligarCaixa() {
  const dialogo = $("#g-dialogo-caixa");
  $("#g-caixa-acao").addEventListener("click", () => {
    const caixa = lerCaixa();
    $("#g-caixa-titulo").textContent = caixa.aberto
      ? "Fechar frente de caixa" : "Abrir frente de caixa";
    $("#g-caixa-texto").textContent = caixa.aberto
      ? "Informe o valor total em dinheiro presente no caixa no ato do fechamento."
      : "Informe o valor total em dinheiro presente no caixa no ato da abertura.";
    $("#g-caixa-confirmar").textContent = caixa.aberto ? "Fechar caixa" : "Abrir caixa";
    $("#g-caixa-valor").value = "";
    dialogo.showModal();
    $("#g-caixa-valor").focus();
  });
  const fechar = () => dialogo.close();
  $("#g-caixa-cancelar").addEventListener("click", fechar);
  $("#g-caixa-fechar-x").addEventListener("click", fechar);
  $("#g-form-caixa").addEventListener("submit", e => {
    e.preventDefault();
    const valor = paraNumero($("#g-caixa-valor").value.replace(/^R\$\s*/i, ""));
    const caixa = lerCaixa();
    if (caixa.aberto) {
      B.gravarJSON(chaveCaixa(estado.loja.slug),
        { aberto: false, fechadoEm: new Date().toISOString(), valorFinal: valor });
      avisar("Caixa fechado com " + moeda(valor) + " ✓");
    } else {
      B.gravarJSON(chaveCaixa(estado.loja.slug),
        { aberto: true, abertoEm: new Date().toISOString(), valorInicial: valor });
      avisar("Caixa aberto com " + moeda(valor) + " ✓");
    }
    dialogo.close();
    desenharCaixa();
  });
}

/* ---------- aba Pedidos ---------- */
const nomeStatus = id => (B.STATUS.find(s => s.id === id) || {}).nome || id;
const proximoStatus = id => {
  const ordem = ["recebido", "preparo", "saiu", "entregue"];
  const i = ordem.indexOf(id);
  return i >= 0 && i < ordem.length - 1 ? ordem[i + 1] : null;
};
function whatsCliente(pedido) {
  let n = String(pedido.whats || "").replace(/\D/g, "");
  if (n.length >= 10 && !n.startsWith("55")) n = "55" + n;
  return n;
}
function mensagemStatus(pedido) {
  const loja = estado.loja;
  const itens = pedido.itens.map(i =>
    i.qtd + "x " + i.nome + (i.detalhe ? " — " + i.detalhe : "")).join("\n");
  const cabecalhos = {
    recebido: "Oba! Recebemos seu pedido! 🥳",
    preparo: "Oba! Seu pedido está EM PRODUÇÃO! 🥳",
    saiu: "Oba! Seu pedido SAIU PARA ENTREGA! 🛵",
    entregue: "Pedido entregue! Obrigado pela preferência! ❤️",
    cancelado: "Seu pedido foi cancelado. Qualquer dúvida, chama a gente por aqui."
  };
  return [
    cabecalhos[pedido.status] || "Atualização do seu pedido",
    "Pedido nº " + pedido.numero + " — " + loja.nome,
    itens,
    pedido.entrega
      ? (pedido.taxaACombinar
        ? "🛵 Delivery — " + (pedido.bairro || "outro bairro") +
          " (taxa de entrega a combinar)\n📍 " + pedido.endereco
        : "🛵 Delivery" + (pedido.bairro ? " — " + pedido.bairro : "") +
          " (taxa " + moeda(pedido.taxa) + ")\n📍 " + pedido.endereco)
      : "🏪 Retirada na loja",
    pedido.taxaServico > 0
      ? "Taxa de serviço (Pix): " + moeda(pedido.taxaServico) : "",
    "Pagamento: " + pedido.pagamento +
      (pedido.pagamentoStatus === "pago" ? " (pago online ✓)" : "") +
      (pedido.troco ? " (troco para R$ " + String(pedido.troco).replace(/^R\$\s*/i, "") + ")" : ""),
    "Total: " + moeda(pedido.total) +
      (pedido.entrega && pedido.taxaACombinar
        ? " + taxa de entrega a combinar" : "")
  ].filter(Boolean).join("\n");
}
function cartaoPedido(p) {
  const quando = new Date(p.data).toLocaleString("pt-BR",
    { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
  const itens = p.itens.map(i =>
    esc(i.qtd + "x " + i.nome) +
    (i.detalhe ? "<small>" + esc(i.detalhe) + "</small>" : "") +
    (i.obs ? "<small>Obs.: " + esc(i.obs) + "</small>" : "")).join("");
  const proximo = proximoStatus(p.status);
  const whats = whatsCliente(p);
  return '<article class="g-pedido' + (p.status === "cancelado" ? " cancelado" : "") + '">' +
    '<div class="g-pedido-topo"><span class="g-pedido-numero">Pedido nº ' + p.numero + "</span>" +
    '<span class="g-pedido-quando">' + quando + "</span></div>" +
    '<div class="g-pedido-itens">' + itens + "</div>" +
    '<div class="g-pedido-meta">' +
      "<span>" + icone("pessoa") + esc(p.cliente || "Cliente") +
        (p.whats ? " • " + esc(p.whats) : "") + "</span>" +
      "<span>" + (p.entrega
        ? icone("entrega") + "Delivery" + (p.bairro ? " • " + esc(p.bairro) : "") +
          " • " + esc(p.endereco) +
          (p.taxaACombinar ? " • " + icone("alerta") + "taxa a combinar" : "")
        : icone("balcao") + "Retirada no balcão") + "</span>" +
      "<span>Pagamento: " + esc(p.pagamento || "-") +
        (p.pagamentoStatus === "pago" ? " (pago online ✓)"
          : p.pagamentoStatus === "aguardando" ? " (aguardando Pix)" : "") +
        (p.troco ? " (troco para R$ " + esc(String(p.troco).replace(/^R\$\s*/i, "")) + ")" : "") + "</span>" +
      (p.obsGeral ? "<span>" + icone("nota") + esc(p.obsGeral) + "</span>" : "") +
    "</div>" +
    '<div class="g-pedido-total">Total ' + moeda(p.total) +
      ' <small style="color:#6f6488">(subtotal ' + moeda(p.subtotal) +
      (p.entrega && p.taxaACombinar ? " + entrega a combinar" : " + entrega " + moeda(p.taxa)) +
      (p.taxaServico > 0 ? " + taxa Pix " + moeda(p.taxaServico) : "") + ")</small></div>" +
    '<div class="g-acoes">' +
      (proximo
        ? '<button type="button" class="principal" data-status="' + proximo +
          '" data-numero="' + p.numero + '">' + icone("direita") + esc(nomeStatus(proximo)) + "</button>"
        : "") +
      (whats
        ? '<a class="whats" target="_blank" rel="noopener" href="https://wa.me/' + whats +
          "?text=" + encodeURIComponent(mensagemStatus(p)) + '">' +
          icone("conversa") + "Avisar cliente</a>"
        : "") +
      (p.status !== "cancelado" && p.status !== "entregue"
        ? '<button type="button" class="perigo" data-status="cancelado" data-numero="' +
          p.numero + '">Cancelar</button>'
        : "") +
      (estado.papel === "admin"
        ? '<button type="button" class="perigo" data-excluir="' + p.numero +
          '">Excluir pedido</button>'
        : "") +
    "</div></article>";
}
function desenharPedidos() {
  const el = $("#g-aba-pedidos");
  const loja = estado.loja;
  const filtro = estado.filtroPedidos, busca = estado.buscaPedidos.trim().toLowerCase();
  const visiveis = estado.pedidos.filter(p =>
    (filtro === "todos" || (filtro === "delivery" ? p.entrega : !p.entrega)) &&
    (!busca || String(p.numero).includes(busca) ||
      String(p.cliente || "").toLowerCase().includes(busca)));
  const colunas = [
    { id: "analise", nome: "Em análise", status: ["recebido"] },
    { id: "producao", nome: "Em produção", status: ["preparo"] },
    { id: "saiu", nome: "Saiu para entrega", status: ["saiu"] },
    { id: "finalizados", nome: "Finalizados", status: ["entregue", "cancelado"] }
  ];
  const botaoFiltro = (id, rotulo, ic) =>
    '<button type="button" class="g-filtro' + (filtro === id ? " ativo" : "") +
    '" data-filtro="' + id + '">' + (ic ? icone(ic) : "") + rotulo + "</button>";
  el.innerHTML =
    '<div class="g-linha-topo"><h2>Meus pedidos</h2>' +
    '<button type="button" class="g-botao-claro" id="g-atualizar-pedidos">' +
    icone("atualizar") + "Atualizar</button></div>" +
    '<div class="g-pedidos-barra"><div class="g-filtros">' +
      botaoFiltro("todos", "Todos") + botaoFiltro("delivery", "Delivery", "entrega") +
      botaoFiltro("retirada", "Retirada", "balcao") +
    '</div><label class="g-busca-pedidos">' + icone("busca") +
      '<input type="search" id="g-busca-pedidos" placeholder="Busque por cliente ou número do pedido" value="' +
      esc(estado.buscaPedidos) + '"></label></div>' +
    '<div class="g-pedidos-faixa"><span>Tempo estimado: <strong>' +
      esc(loja.tempoEntregaTexto || "não definido") + "</strong></span>" +
      "<span>Pedido mínimo: <strong>" + moeda(loja.pedidoMinimo) + "</strong></span>" +
      '<label class="g-aceitar"><input type="checkbox" id="g-aceitar-pedidos"' +
      (loja.fechadaManual ? "" : " checked") + "> Aceitar pedidos no site</label></div>" +
    (!estado.pedidos.length
      ? '<div class="vazio"><span class="grande">' + icone("recibo") + "</span>Nenhum pedido ainda." +
        (estado.modo === "demo"
          ? "<br>Faça um pedido de teste no site neste aparelho, ou:" +
            '<br><br><button type="button" class="g-botao-claro" id="g-pedido-exemplo">Criar pedido de exemplo</button>'
          : "") + "</div>"
      : '<div class="g-colunas">' + colunas.map(col => {
          const lista = visiveis.filter(p => col.status.includes(p.status));
          return '<section class="g-coluna ' + col.id + '">' +
            '<div class="g-coluna-topo"><span>' + col.nome + '</span>' +
            '<span class="g-badge">' + lista.length + "</span></div>" +
            (lista.length ? lista.map(cartaoPedido).join("")
              : '<div class="g-coluna-vazia">Nenhum pedido aqui</div>') +
            "</section>";
        }).join("") + "</div>");
  $("#g-atualizar-pedidos").addEventListener("click", async () => {
    await abrirLoja(estado.loja.slug);
    avisar("Pedidos atualizados ✓");
  });
  $$("[data-filtro]", el).forEach(b => b.addEventListener("click", () => {
    estado.filtroPedidos = b.dataset.filtro;
    desenharPedidos();
  }));
  const campoBusca = $("#g-busca-pedidos");
  campoBusca.addEventListener("input", () => {
    estado.buscaPedidos = campoBusca.value;
    const pos = campoBusca.selectionStart;
    desenharPedidos();
    const novo = $("#g-busca-pedidos");
    novo.focus(); novo.setSelectionRange(pos, pos);
  });
  $("#g-aceitar-pedidos").addEventListener("change", async e => {
    estado.loja.fechadaManual = !e.target.checked;
    await salvarLoja();
  });
  const exemplo = $("#g-pedido-exemplo");
  if (exemplo) exemplo.addEventListener("click", criarPedidoExemplo);
  $$("[data-status]", el).forEach(b => b.addEventListener("click", async () => {
    await mudarStatus(Number(b.dataset.numero), b.dataset.status);
  }));
  $$("[data-excluir]", el).forEach(b => b.addEventListener("click", async () => {
    await excluirPedido(Number(b.dataset.excluir));
  }));
}
async function excluirPedido(numero) {
  if (!confirm("Excluir o pedido nº " + numero + " de vez? " +
    "Ele some do painel e das vendas. Não tem como desfazer.")) return;
  try {
    if (estado.modo === "demo") {
      const slug = estado.loja.slug;
      B.gravarJSON(B.chavePedidos(slug),
        B.lerJSON(B.chavePedidos(slug), []).filter(p => p.numero !== numero));
    } else {
      const { error } = await B.supabase().from("pedidos_pedidos")
        .delete().eq("id", numero);
      if (error) throw error;
    }
    estado.pedidos = estado.pedidos.filter(p => p.numero !== numero);
    atualizarBadgePedidos();
    desenharPedidos();
    avisar("Pedido nº " + numero + " excluído ✓");
  } catch (e) {
    console.error(e);
    avisar("Não deu pra excluir. Só o administrador consegue apagar pedido.");
  }
}
async function mudarStatus(numero, statusId) {
  try {
    if (estado.modo === "demo") {
      salvarStatusDemo(estado.loja.slug, numero, statusId);
    } else {
      const { error } = await B.supabase().from("pedidos_pedidos")
        .update({ status: statusId }).eq("id", numero);
      if (error) throw error;
    }
    const pedido = estado.pedidos.find(p => p.numero === numero);
    if (pedido) pedido.status = statusId;
    atualizarBadgePedidos();
    desenharPedidos();
    avisar("Pedido nº " + numero + ": " + nomeStatus(statusId) + " ✓");
  } catch (e) {
    console.error(e);
    avisar("Não deu pra mudar o status. Tenta de novo.");
  }
}
function criarPedidoExemplo() {
  const slug = estado.loja.slug;
  const pedidos = B.lerJSON(B.chavePedidos(slug), []);
  const numero = pedidos.reduce((m, p) => Math.max(m, p.numero || 0), 0) + 1;
  const primeiroBairro = B.bairrosEntregaDe(estado.loja.bairrosEntrega)[0];
  const taxaExemplo = primeiroBairro
    ? primeiroBairro.taxa : (estado.loja.taxaEntrega || 0);
  pedidos.unshift({
    numero, data: new Date().toISOString(), status: 0,
    itens: [{ nome: "Pizza Grande", detalhe: "1/2 Caipira + 1/2 Nutella com Ninho",
              obs: "", qtd: 1, precoUnit: 26 }],
    subtotal: 26, taxa: taxaExemplo,
    total: 26 + taxaExemplo,
    entrega: true,
    bairro: primeiroBairro ? primeiroBairro.bairro : "Centro",
    taxaACombinar: false,
    endereco: "Rua de Exemplo, 123 - " +
      (primeiroBairro ? primeiroBairro.bairro : "Centro"),
    pagamento: "Dinheiro", troco: "", obsGeral: "",
    nome: "Cliente Exemplo", whats: ""
  });
  B.gravarJSON(B.chavePedidos(slug), pedidos);
  estado.pedidos = pedidosDemo(slug);
  atualizarBadgePedidos();
  desenharPedidos();
}

/* ---------- aba Cardápio ---------- */
const paraNumero = v => {
  const n = parseFloat(String(v == null ? "" : v).replace(/\./g, "").replace(",", "."));
  return isNaN(n) ? 0 : Math.round(n * 100) / 100;
};
const valorInput = v => v == null ? "" : String(v).replace(".", ",");

function gruposHTML(grupos, ref) {
  return (grupos || []).map((g, gi) =>
    '<div class="g-grupo"><h4>Grupo de opções: ' + esc(g.nome || "sem nome") + "</h4>" +
    '<div class="g-grade3">' +
      '<label class="g-rotulo">Nome do grupo<input class="campo" value="' + esc(g.nome || "") +
        '" data-ref="' + ref + '" data-grupo="' + gi + '" data-gcampo="nome"></label>' +
      '<label class="g-rotulo">Tipo<select class="campo" data-ref="' + ref +
        '" data-grupo="' + gi + '" data-gcampo="tipo">' +
        '<option value="unica"' + (g.tipo === "unica" ? " selected" : "") + '>Escolha 1 (tamanho/molho)</option>' +
        '<option value="multipla"' + (g.tipo === "multipla" ? " selected" : "") + '>Várias (adicionais)</option>' +
      "</select></label>" +
      '<label class="g-interruptor" style="align-self:end;padding-bottom:12px">' +
        '<input type="checkbox" data-ref="' + ref + '" data-grupo="' + gi +
        '" data-gcampo="obrigatoria"' + (g.obrigatoria ? " checked" : "") + "> Obrigatório</label>" +
    "</div>" +
    (g.tipo === "multipla"
      ? '<div class="g-grade2" style="margin-top:10px">' +
        '<label class="g-rotulo">Mínimo de escolhas<input class="campo" inputmode="numeric" value="' +
          esc(g.minimo == null ? 0 : g.minimo) + '" data-ref="' + ref + '" data-grupo="' + gi +
          '" data-gcampo="minimo"></label>' +
        '<label class="g-rotulo">Máximo de escolhas<input class="campo" inputmode="numeric" value="' +
          esc(g.maximo == null ? "" : g.maximo) + '" data-ref="' + ref + '" data-grupo="' + gi +
          '" data-gcampo="maximo"></label></div>'
      : "") +
    (g.opcoes || []).map((op, oi) =>
      '<div class="g-opcao-linha">' +
        '<label class="g-rotulo">Opção<input class="campo" value="' + esc(op.nome || "") +
          '" data-ref="' + ref + '" data-grupo="' + gi + '" data-opcao="' + oi + '" data-ocampo="nome"></label>' +
        '<label class="g-rotulo">Preço total<small>substitui o base</small><input class="campo" inputmode="decimal" value="' +
          valorInput(op.preco) + '" data-ref="' + ref + '" data-grupo="' + gi + '" data-opcao="' + oi +
          '" data-ocampo="preco"></label>' +
        '<label class="g-rotulo">Acréscimo<small>soma ao preço</small><input class="campo" inputmode="decimal" value="' +
          valorInput(op.acrescimo) + '" data-ref="' + ref + '" data-grupo="' + gi + '" data-opcao="' + oi +
          '" data-ocampo="acrescimo"></label>' +
        '<label class="g-interruptor"><input type="checkbox" data-ref="' + ref + '" data-grupo="' + gi +
          '" data-opcao="' + oi + '" data-ocampo="padrao"' + (op.padrao ? " checked" : "") + "> Padrão</label>" +
        '<button type="button" class="g-botao-claro" data-acao="excluir-opcao" data-ref="' + ref +
          '" data-grupo="' + gi + '" data-opcao="' + oi + '">Excluir</button>' +
      "</div>").join("") +
    '<div class="g-botoes-mini">' +
      '<button type="button" data-acao="nova-opcao" data-ref="' + ref + '" data-grupo="' + gi + '">+ Opção</button>' +
      '<button type="button" class="perigo" data-acao="excluir-grupo" data-ref="' + ref +
        '" data-grupo="' + gi + '">Excluir grupo</button>' +
    "</div></div>"
  ).join("") +
  '<div class="g-botoes-mini"><button type="button" data-acao="novo-grupo" data-ref="' +
    ref + '">+ Grupo de opções (tamanho, molho, adicionais...)</button></div>';
}

function desenharCardapio() {
  const loja = estado.loja;
  $("#g-aba-cardapio").innerHTML =
    '<div class="g-linha-topo"><h2>Produtos</h2></div>' +
    '<p class="g-ajuda" style="margin-bottom:14px">Altere o que quiser e toque em ' +
    "<strong>Salvar cardápio</strong> no fim. Item <strong>pausado</strong> some do site " +
    "(esgotado) sem precisar excluir.</p>" +
    loja.categorias.map((cat, ci) =>
      '<section class="g-categoria">' +
      '<div class="g-categoria-topo"><div class="g-grade2">' +
        '<label class="g-rotulo">Nome da categoria<input class="campo" value="' + esc(cat.nome) +
          '" data-cat="' + ci + '" data-ccampo="nome"></label>' +
        '<label class="g-rotulo">Tipo<select class="campo" data-cat="' + ci + '" data-ccampo="tipo">' +
          '<option value="simples"' + (cat.tipo !== "montavel" ? " selected" : "") + ">Itens simples / configuráveis</option>" +
          '<option value="montavel"' + (cat.tipo === "montavel" ? " selected" : "") + ">Montável meio a meio (pizza)</option>" +
        "</select></label></div>" +
        '<label class="g-rotulo">Descrição da categoria<input class="campo" value="' +
          esc(cat.descricao || "") + '" data-cat="' + ci + '" data-ccampo="descricao"></label>' +
      "</div>" +
      (cat.tipo === "montavel"
        ? '<div class="g-montador"><div class="g-grade3">' +
          '<label class="g-rotulo">Nome do item montado<input class="campo" value="' +
            esc((cat.montador || {}).nomeItem || "") + '" data-cat="' + ci + '" data-mcampo="nomeItem"></label>' +
          '<label class="g-rotulo">Detalhe<input class="campo" value="' +
            esc((cat.montador || {}).detalhe || "") + '" data-cat="' + ci + '" data-mcampo="detalhe"></label>' +
          '<label class="g-rotulo">Máx. de sabores<input class="campo" inputmode="numeric" value="' +
            esc((cat.montador || {}).maxSabores || 2) + '" data-cat="' + ci + '" data-mcampo="maxSabores"></label>' +
          "</div>" + gruposHTML((cat.montador || {}).opcoes, "m:" + ci) + "</div>"
        : "") +
      cat.itens.map((item, ii) =>
        '<article class="g-item' + (item.pausado ? " pausado" : "") + '">' +
        '<div class="g-item-topo">' +
          (item.foto ? '<img class="g-item-foto" src="' + esc(fotoDaLoja(item.foto)) + '" alt="">'
                     : '<div class="g-item-semfoto">' + esc((item.nome || "?").charAt(0)) + "</div>") +
          '<div style="flex:1"><strong>' + esc(item.nome || "Item sem nome") + "</strong>" +
          '<div class="g-ajuda">' + moeda(item.preco) +
            (item.pausado ? " • PAUSADO (fora do site)" : "") + "</div></div>" +
        "</div>" +
        '<div class="g-grade2" style="margin-top:12px">' +
          '<label class="g-rotulo">Nome<input class="campo" value="' + esc(item.nome) +
            '" data-cat="' + ci + '" data-item="' + ii + '" data-icampo="nome"></label>' +
          '<label class="g-rotulo">Preço (R$)<input class="campo" inputmode="decimal" value="' +
            valorInput(item.preco) + '" data-cat="' + ci + '" data-item="' + ii + '" data-icampo="preco"></label>' +
        "</div>" +
        '<label class="g-rotulo" style="margin-top:10px">Descrição<input class="campo" value="' +
          esc(item.descricao || "") + '" data-cat="' + ci + '" data-item="' + ii + '" data-icampo="descricao"></label>' +
        '<div class="g-foto-linha" style="margin-top:10px">' +
          '<label class="g-rotulo">Foto (endereço/URL)<input class="campo" value="' + esc(item.foto || "") +
            '" placeholder="assets/foto.jpg ou https://..." data-cat="' + ci + '" data-item="' + ii +
            '" data-icampo="foto"></label>' +
          '<label class="g-botao-claro" style="text-align:center;cursor:pointer">Enviar foto' +
            '<input type="file" accept="image/*" hidden data-upload="item" data-cat="' + ci +
            '" data-item="' + ii + '"></label>' +
        "</div>" +
        '<div class="g-interruptores">' +
          '<label class="g-interruptor"><input type="checkbox" data-cat="' + ci + '" data-item="' + ii +
            '" data-icampo="pausado"' + (item.pausado ? " checked" : "") + "> Pausado (esgotado)</label>" +
          '<label class="g-interruptor"><input type="checkbox" data-cat="' + ci + '" data-item="' + ii +
            '" data-icampo="destaque"' + (item.destaque ? " checked" : "") + "> Destaque</label>" +
        "</div>" +
        gruposHTML(item.opcoes, "i:" + ci + ":" + ii) +
        '<div class="g-botoes-mini">' +
          '<button type="button" data-acao="item-sobe" data-cat="' + ci + '" data-item="' + ii + '">' + icone("cima") + 'Subir</button>' +
          '<button type="button" data-acao="item-desce" data-cat="' + ci + '" data-item="' + ii + '">' + icone("baixo") + 'Descer</button>' +
          '<button type="button" class="perigo" data-acao="excluir-item" data-cat="' + ci +
            '" data-item="' + ii + '">Excluir item</button>' +
        "</div></article>"
      ).join("") +
      '<div class="g-botoes-mini">' +
        '<button type="button" data-acao="novo-item" data-cat="' + ci + '">+ Novo item</button>' +
        '<button type="button" data-acao="cat-sobe" data-cat="' + ci + '">' + icone("cima") + 'Categoria</button>' +
        '<button type="button" data-acao="cat-desce" data-cat="' + ci + '">' + icone("baixo") + 'Categoria</button>' +
        '<button type="button" class="perigo" data-acao="excluir-categoria" data-cat="' + ci + '">Excluir categoria</button>' +
      "</div></section>"
    ).join("") +
    '<div class="g-botoes-mini"><button type="button" data-acao="nova-categoria">+ Nova categoria</button></div>' +
    '<button type="button" class="botao-principal g-salvar" id="g-salvar-cardapio">' +
      "<span>Salvar cardápio</span></button>";
  ligarCardapio();
}

function fonteOpcoes(ref) {
  const partes = ref.split(":");
  const cat = estado.loja.categorias[Number(partes[1])];
  if (partes[0] === "m") {
    cat.montador = cat.montador || { nomeItem: "", detalhe: "", maxSabores: 2 };
    cat.montador.opcoes = cat.montador.opcoes || [];
    return cat.montador.opcoes;
  }
  const item = cat.itens[Number(partes[2])];
  item.opcoes = item.opcoes || [];
  return item.opcoes;
}
function mover(lista, i, direcao) {
  const j = i + direcao;
  if (j < 0 || j >= lista.length) return;
  [lista[i], lista[j]] = [lista[j], lista[i]];
}

function ligarCardapio() {
  const raiz = $("#g-aba-cardapio");
  raiz.oninput = e => {
    const el = e.target, loja = estado.loja;
    if (el.dataset.ccampo && el.dataset.cat != null && el.dataset.item == null) {
      loja.categorias[+el.dataset.cat][el.dataset.ccampo] = el.value;
    } else if (el.dataset.mcampo) {
      const cat = loja.categorias[+el.dataset.cat];
      cat.montador = cat.montador || {};
      cat.montador[el.dataset.mcampo] =
        el.dataset.mcampo === "maxSabores" ? Math.max(1, parseInt(el.value, 10) || 2) : el.value;
    } else if (el.dataset.icampo) {
      const item = loja.categorias[+el.dataset.cat].itens[+el.dataset.item];
      if (el.type === "checkbox") item[el.dataset.icampo] = el.checked;
      else if (el.dataset.icampo === "preco") item.preco = paraNumero(el.value);
      else item[el.dataset.icampo] = el.value;
    } else if (el.dataset.gcampo) {
      const grupo = fonteOpcoes(el.dataset.ref)[+el.dataset.grupo];
      if (el.type === "checkbox") grupo[el.dataset.gcampo] = el.checked;
      else if (el.dataset.gcampo === "minimo" || el.dataset.gcampo === "maximo")
        grupo[el.dataset.gcampo] = el.value === "" ? undefined : parseInt(el.value, 10) || 0;
      else grupo[el.dataset.gcampo] = el.value;
    } else if (el.dataset.ocampo) {
      const op = fonteOpcoes(el.dataset.ref)[+el.dataset.grupo].opcoes[+el.dataset.opcao];
      if (el.type === "checkbox") op[el.dataset.ocampo] = el.checked;
      else if (el.dataset.ocampo === "preco" || el.dataset.ocampo === "acrescimo")
        op[el.dataset.ocampo] = el.value === "" ? undefined : paraNumero(el.value);
      else op[el.dataset.ocampo] = el.value;
    }
  };
  raiz.onchange = async e => {
    const el = e.target;
    if (el.dataset.ccampo === "tipo" || el.dataset.gcampo === "tipo" ||
        el.dataset.icampo === "pausado" || el.dataset.icampo === "foto") {
      desenharCardapio();
    }
    if (el.dataset.upload === "item" && el.files && el.files[0]) {
      const url = await enviarFoto(el.files[0]);
      if (url) {
        estado.loja.categorias[+el.dataset.cat].itens[+el.dataset.item].foto = url;
        desenharCardapio();
        avisar("Foto enviada ✓ Não esquece de salvar o cardápio.");
      }
    }
  };
  raiz.onclick = e => {
    const btn = e.target.closest("[data-acao]");
    if (!btn) return;
    const loja = estado.loja, ci = Number(btn.dataset.cat), ii = Number(btn.dataset.item);
    const acao = btn.dataset.acao;
    if (acao === "nova-categoria")
      loja.categorias.push({ id: "categoria-" + Date.now(), nome: "Nova categoria", tipo: "simples", itens: [] });
    else if (acao === "excluir-categoria") {
      if (!confirm("Excluir a categoria e todos os itens dela?")) return;
      const [removida] = loja.categorias.splice(ci, 1);
      if (removida && removida._id) estado.excluidos.categorias.push(removida._id);
    }
    else if (acao === "cat-sobe") mover(loja.categorias, ci, -1);
    else if (acao === "cat-desce") mover(loja.categorias, ci, 1);
    else if (acao === "novo-item")
      loja.categorias[ci].itens.push({ id: "item-" + Date.now(), nome: "Novo item", preco: 0, foto: "", descricao: "" });
    else if (acao === "excluir-item") {
      if (!confirm("Excluir este item do cardápio?")) return;
      const [removido] = loja.categorias[ci].itens.splice(ii, 1);
      if (removido && removido._id) estado.excluidos.itens.push(removido._id);
    }
    else if (acao === "item-sobe") mover(loja.categorias[ci].itens, ii, -1);
    else if (acao === "item-desce") mover(loja.categorias[ci].itens, ii, 1);
    else if (acao === "novo-grupo")
      fonteOpcoes(btn.dataset.ref).push({
        id: "grupo-" + Date.now(), nome: "Novo grupo", tipo: "multipla",
        obrigatoria: false, minimo: 0, maximo: 3,
        opcoes: [{ id: "opcao-" + Date.now(), nome: "Nova opção", acrescimo: 0 }]
      });
    else if (acao === "excluir-grupo")
      fonteOpcoes(btn.dataset.ref).splice(Number(btn.dataset.grupo), 1);
    else if (acao === "nova-opcao")
      fonteOpcoes(btn.dataset.ref)[Number(btn.dataset.grupo)].opcoes
        .push({ id: "opcao-" + Date.now(), nome: "Nova opção", acrescimo: 0 });
    else if (acao === "excluir-opcao")
      fonteOpcoes(btn.dataset.ref)[Number(btn.dataset.grupo)].opcoes
        .splice(Number(btn.dataset.opcao), 1);
    else return;
    desenharCardapio();
  };
  $("#g-salvar-cardapio").addEventListener("click", salvarCardapio);
}

/* garante ids/slugs únicos antes de salvar */
function normalizarCardapio(loja) {
  const usados = new Set();
  const unico = base => {
    let id = B.slugify(base), n = 2;
    while (usados.has(id)) id = B.slugify(base) + "-" + (n++);
    usados.add(id);
    return id;
  };
  loja.categorias.forEach(cat => {
    cat.id = unico(cat.id && !/^\d+$/.test(cat.id) ? cat.id : cat.nome);
    if (cat.tipo === "montavel") {
      cat.montador = Object.assign(
        { nomeItem: "Item montável", detalhe: "", maxSabores: 2, regraPreco: "media" },
        cat.montador || {});
    }
    cat.itens.forEach(item => {
      item.id = unico(item.id && !/^\d+$/.test(item.id) ? item.id : item.nome);
      item.preco = paraNumero(item.preco);
      (item.opcoes || []).forEach(g => {
        g.id = unico(g.id || g.nome);
        (g.opcoes || []).forEach(op => { op.id = unico(op.id || op.nome); });
      });
    });
    ((cat.montador || {}).opcoes || []).forEach(g => {
      g.id = unico(g.id || g.nome);
      (g.opcoes || []).forEach(op => { op.id = unico(op.id || op.nome); });
    });
  });
}
async function salvarCardapio() {
  const loja = estado.loja;
  normalizarCardapio(loja);
  try {
    if (estado.modo === "demo") {
      B.salvarLojaDemo(loja);
    } else {
      await salvarCardapioBanco(loja);
      estado.excluidos = { categorias: [], itens: [] };
      estado.loja = await B.buscarLojaBanco(B.supabase(), loja.slug);
      desenharCardapio();
    }
    avisar("Cardápio salvo ✓ Já vale no site" +
      (estado.modo === "demo" ? " (neste aparelho)." : "."));
  } catch (e) {
    console.error(e);
    avisar("Não deu pra salvar o cardápio: " + (e.message || e));
  }
}

/* ---------- salvar no banco / foto no Storage ---------- */
const ehUuid = v => /^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(String(v || ""));
async function salvarGruposBanco(sb, lojaId, grupos, dono) {
  // apaga os grupos atuais do item/categoria e regrava (opções vão junto)
  let apagar = sb.from("pedidos_opcoes_grupos").delete().eq("loja_id", lojaId);
  apagar = dono.item_id ? apagar.eq("item_id", dono.item_id)
                        : apagar.eq("categoria_id", dono.categoria_id);
  const { error: erroApagar } = await apagar;
  if (erroApagar) throw erroApagar;
  for (const [gi, g] of (grupos || []).entries()) {
    const { data: grupo, error } = await sb.from("pedidos_opcoes_grupos").insert({
      loja_id: lojaId, item_id: dono.item_id || null,
      categoria_id: dono.categoria_id || null,
      slug: g.id, nome: g.nome, tipo: g.tipo,
      obrigatoria: !!g.obrigatoria,
      minimo: g.minimo == null ? null : g.minimo,
      maximo: g.maximo == null ? null : g.maximo, ordem: gi
    }).select("id").single();
    if (error) throw error;
    if ((g.opcoes || []).length) {
      const { error: erroOp } = await sb.from("pedidos_opcoes").insert(
        g.opcoes.map((op, oi) => ({
          grupo_id: grupo.id, loja_id: lojaId, slug: op.id, nome: op.nome,
          preco: op.preco == null ? null : op.preco,
          acrescimo: op.acrescimo == null ? null : op.acrescimo,
          padrao: !!op.padrao, foto_url: op.foto || "", ordem: oi
        })));
      if (erroOp) throw erroOp;
    }
  }
}
async function salvarCardapioBanco(loja) {
  const sb = B.supabase();
  if (estado.excluidos.itens.length) {
    const { error } = await sb.from("pedidos_itens")
      .delete().in("id", estado.excluidos.itens);
    if (error) throw error;
  }
  if (estado.excluidos.categorias.length) {
    const { error } = await sb.from("pedidos_categorias")
      .delete().in("id", estado.excluidos.categorias);
    if (error) throw error;
  }
  for (const [ci, cat] of loja.categorias.entries()) {
    const linhaCat = {
      loja_id: loja._id, slug: cat.id, nome: cat.nome,
      descricao: cat.descricao || "", tipo: cat.tipo || "simples",
      montador: cat.tipo === "montavel"
        ? { nomeItem: cat.montador.nomeItem, detalhe: cat.montador.detalhe,
            maxSabores: cat.montador.maxSabores, regraPreco: "media" }
        : {},
      ordem: ci, ativa: true
    };
    if (ehUuid(cat._id)) linhaCat.id = cat._id;
    const { data: catSalva, error: erroCat } = await sb
      .from("pedidos_categorias")
      .upsert(linhaCat, { onConflict: "loja_id,slug" })
      .select("id").single();
    if (erroCat) throw erroCat;
    cat._id = catSalva.id;
    await salvarGruposBanco(sb, loja._id,
      cat.tipo === "montavel" ? (cat.montador.opcoes || []) : [],
      { categoria_id: cat._id });
    for (const [ii, item] of cat.itens.entries()) {
      const linhaItem = {
        loja_id: loja._id, categoria_id: cat._id, slug: item.id,
        nome: item.nome, descricao: item.descricao || "",
        preco: item.preco, foto_url: item.foto || "",
        destaque: !!item.destaque, pausado: !!item.pausado, ordem: ii
      };
      if (ehUuid(item._id)) linhaItem.id = item._id;
      const { data: itemSalvo, error: erroItem } = await sb
        .from("pedidos_itens")
        .upsert(linhaItem, { onConflict: "categoria_id,slug" })
        .select("id").single();
      if (erroItem) throw erroItem;
      item._id = itemSalvo.id;
      await salvarGruposBanco(sb, loja._id, item.opcoes || [], { item_id: item._id });
    }
  }
}
async function enviarFoto(arquivo) {
  if (estado.modo === "demo") {
    avisar("Na demonstração local, cole o endereço (URL) da foto. " +
      "Upload de foto funciona com o banco ligado.");
    return null;
  }
  try {
    const sb = B.supabase();
    const extensao = (arquivo.name.split(".").pop() || "jpg").toLowerCase();
    const caminho = estado.loja.slug + "/" + Date.now() + "-" +
      B.slugify(arquivo.name.replace(/\.[^.]+$/, "")) + "." + extensao;
    const { error } = await sb.storage.from("pedidos-fotos")
      .upload(caminho, arquivo, { upsert: true });
    if (error) throw error;
    return sb.storage.from("pedidos-fotos").getPublicUrl(caminho).data.publicUrl;
  } catch (e) {
    console.error(e);
    avisar("Não deu pra enviar a foto: " + (e.message || e));
    return null;
  }
}

/* ---------- aba Loja ---------- */
const PAGAMENTOS_MODELO = [
  { id: "pix", nome: "Pix", detalhe: "Pagamento na confirmação do pedido" },
  { id: "dinheiro", nome: "Dinheiro", detalhe: "Pagamento na entrega", pedeTroco: true },
  { id: "cartao", nome: "Cartão na entrega", detalhe: "Crédito ou débito na maquininha" }
];

/* ---------- aba Layout ---------- */
function desenharLayout() {
  const loja = estado.loja;
  const cores = loja.cores || (loja.cores = {});
  const campoCor = (chave, rotulo) =>
    '<label class="g-rotulo">' + rotulo + '<input type="color" value="' +
    esc(cores[chave] || "#17100c") + '" data-lcor="' + chave + '"></label>';
  const primeiros = [];
  (loja.categorias || []).forEach(c => (c.itens || []).forEach(i => {
    if (primeiros.length < 3) primeiros.push(i);
  }));
  $("#g-aba-layout").innerHTML =
    '<div class="g-linha-topo"><h2>Layout do site</h2></div>' +
    '<p class="g-ajuda" style="margin-bottom:14px">Nome, logo, capa e cores que o cliente vê. ' +
    "O celular ao lado mostra como fica; toque em <strong>Salvar layout</strong> pra valer no site.</p>" +
    '<div class="g-layout-grade"><div>' +
    '<section class="g-categoria"><h3 style="margin-bottom:10px">Identidade</h3>' +
      '<div class="g-grade2">' +
        '<label class="g-rotulo">Nome da loja<input class="campo" value="' + esc(loja.nome) + '" data-lcampo="nome"></label>' +
        '<label class="g-rotulo">Slogan<input class="campo" value="' + esc(loja.slogan || "") + '" data-lcampo="slogan"></label>' +
      "</div>" +
      '<div class="g-grade2" style="margin-top:10px">' +
        '<label class="g-rotulo">Logo (endereço/URL)<span class="g-foto-linha">' +
          '<input class="campo" value="' + esc(loja.logo || "") + '" data-lcampo="logo">' +
          '<label class="g-upload">Enviar foto<input type="file" accept="image/*" data-upload-loja="logo" hidden></label></span></label>' +
        '<label class="g-rotulo">Foto de capa (endereço/URL)<span class="g-foto-linha">' +
          '<input class="campo" value="' + esc(loja.fotoCapa || "") + '" data-lcampo="fotoCapa">' +
          '<label class="g-upload">Enviar foto<input type="file" accept="image/*" data-upload-loja="fotoCapa" hidden></label></span></label>' +
      "</div>" +
      '<div class="g-grade3" style="margin-top:10px">' +
        campoCor("primaria", "Cor principal") +
        campoCor("fundo", "Cor de fundo") +
        campoCor("superficie", "Cor dos cartões") +
      "</div>" +
    "</section>" +
    '<button type="button" class="botao-principal g-salvar" id="g-salvar-layout">' +
      "<span>Salvar layout</span></button></div>" +
    '<div class="g-preview" aria-hidden="true"><div class="g-preview-tela">' +
      '<div class="g-preview-capa"' +
        (loja.fotoCapa ? ' style="background-image:linear-gradient(rgba(20,8,45,.25),rgba(20,8,45,.65)),url(' + esc(fotoDaLoja(loja.fotoCapa)) + ')"' : "") + ">" +
        (loja.logo ? '<img src="' + esc(fotoDaLoja(loja.logo)) + '" alt="">' : "") +
        "<div><strong>" + esc(loja.nome || "Sua loja") + "</strong><small>" +
        esc(loja.slogan || "Peça pelo site, sem baixar aplicativo") + "</small></div></div>" +
      '<div class="g-preview-corpo">' +
        (primeiros.length ? primeiros.map(i =>
          '<div class="g-preview-item"><span class="g-preview-foto">' +
          (i.foto ? '<img src="' + esc(fotoDaLoja(i.foto)) + '" alt="">'
                  : esc((i.nome || "?").charAt(0))) + "</span><span style=\"flex:1\"><strong>" +
          esc(i.nome || "Produto") + "</strong><br><small>" + moeda(i.preco) +
          "</small></span></div>").join("")
          : '<div class="g-preview-item">Seus produtos aparecem aqui</div>') +
        '<div class="g-preview-botao">Ver cardápio e pedir</div>' +
      "</div></div></div></div>";
  ligarCamposLoja($("#g-aba-layout"), desenharLayout);
  $("#g-salvar-layout").addEventListener("click", salvarLoja);
}

/* ---------- aba Início (tela inicial do assinante) ---------- */
function formatarDataAssinatura(valor) {
  if (!valor) return "";
  const texto = String(valor);
  const partes = texto.match(/^(\d{4})-(\d{2})-(\d{2})/);
  const data = partes
    ? new Date(Number(partes[1]), Number(partes[2]) - 1, Number(partes[3]))
    : new Date(texto);
  if (isNaN(data)) return "";
  return data.toLocaleDateString("pt-BR",
    { day: "2-digit", month: "2-digit", year: "numeric" });
}
function desenharInicio() {
  const loja = estado.loja;
  const status = loja.statusAssinatura || "ativa";
  const endereco = (loja.slug || "") + ".linkeaqui.com.br";
  const linkLoja = "https://" + endereco;
  const selos = {
    ativa: { classe: "ativa", texto: "Sua loja está no ar",
      detalhe: "Site publicado e recebendo pedidos." },
    pausada: { classe: "pausada", texto: "Sua loja está pausada",
      detalhe: "O site parou de receber pedidos. Regularize pra voltar ao ar — cardápio e dados continuam salvos." },
    rascunho: { classe: "rascunho", texto: "Sua loja está em rascunho",
      detalhe: "Monte o cardápio à vontade. Ao assinar, o site entra no ar neste endereço." }
  };
  const selo = selos[status] || selos.ativa;
  const vencimento = formatarDataAssinatura(loja.proximaCobranca);
  const hoje = new Date().toDateString();
  const pedidosHoje = estado.pedidos.filter(p =>
    new Date(p.data).toDateString() === hoje);
  const validosHoje = pedidosHoje.filter(p => p.status !== "cancelado");
  const vendasHoje = validosHoje.reduce((t, p) => t + Number(p.total || 0), 0);
  const novos = estado.pedidos.filter(p => p.status === "recebido").length;
  const textoWhats = encodeURIComponent(
    "Peça online na " + (loja.nome || "nossa loja") + ": " + linkLoja);
  const botaoPlano = status === "ativa" ? "" :
    '<button type="button" class="g-inicio-botao principal" id="g-inicio-assinar">' +
      icone("check") + (status === "pausada"
        ? "Regularizar — R$ 79,90/mês" : "Assinar — R$ 79,90/mês") + "</button>";
  const detalhePlano = status === "ativa"
    ? (vencimento
        ? "Próxima cobrança em <strong>" + vencimento + "</strong>."
        : "Plano ativo. Sem comissão sobre as vendas.")
    : status === "pausada"
      ? (vencimento
          ? "Vencimento em <strong>" + vencimento + "</strong>. Regularize pra reativar na hora."
          : "Regularize pra reativar na hora.")
      : "Assine pra publicar o site e começar a receber pedidos.";

  $("#g-aba-inicio").innerHTML =
    '<div class="g-linha-topo"><h2>Olá! Sua loja em um relance</h2></div>' +
    '<section class="g-inicio-status ' + selo.classe + '">' +
      '<span class="g-inicio-selo"><i></i>' + selo.texto + "</span>" +
      "<h3>" + esc(loja.nome || "Sua loja") + "</h3>" +
      "<p>" + selo.detalhe + "</p>" +
      '<div class="g-inicio-endereco">' + icone("loja") +
        "<strong>" + esc(endereco) + "</strong></div>" +
      '<div class="g-inicio-acoes">' +
        '<button type="button" class="g-inicio-botao" id="g-inicio-copiar">' +
          icone("copiar") + "Copiar link</button>" +
        '<a class="g-inicio-botao whats" target="_blank" rel="noopener" ' +
          'href="https://wa.me/?text=' + textoWhats + '">' +
          icone("conversa") + "Compartilhar no WhatsApp</a>" +
        '<a class="g-inicio-botao" target="_blank" rel="noopener" href="' +
          esc(linkLoja) + '">' + icone("olho") + "Ver meu site</a>" +
      "</div></section>" +
    '<div class="g-inicio-grade">' +
      '<section class="g-cartao g-inicio-cartao">' +
        '<span class="g-inicio-rotulo">' + icone("calendario") + "Seu plano</span>" +
        '<strong class="g-inicio-valor">LinkeAqui <small>R$ 79,90/mês</small></strong>' +
        "<p>" + detalhePlano + "</p>" + botaoPlano +
      "</section>" +
      '<section class="g-cartao g-inicio-cartao">' +
        '<span class="g-inicio-rotulo">' + icone("grafico") + "Hoje na loja</span>" +
        '<div class="g-inicio-hoje">' +
          "<div><strong>" + pedidosHoje.length + "</strong><small>pedido(s) hoje</small></div>" +
          "<div><strong>" + moeda(vendasHoje) + "</strong><small>em vendas hoje</small></div>" +
        "</div>" +
        "<p>" + (novos
          ? novos + " pedido(s) novo(s) esperando você."
          : "Nenhum pedido novo esperando agora.") + "</p>" +
        '<button type="button" class="g-inicio-botao principal" data-ir="pedidos">' +
          icone("recibo") + "Ver pedidos</button>" +
      "</section>" +
    "</div>" +
    '<section class="g-cartao g-inicio-atalhos">' +
      "<h3>Atalhos</h3><div>" +
        '<button type="button" data-ir="cardapio">' + icone("cardapio") +
          "<span><strong>Cardápio e produtos</strong><small>Itens, preços e fotos</small></span></button>" +
        '<button type="button" data-ir="layout">' + icone("paleta") +
          "<span><strong>Layout do site</strong><small>Logo, capa e cores</small></span></button>" +
        '<button type="button" data-ir="vendas">' + icone("grafico") +
          "<span><strong>Vendas</strong><small>Resumo e mais vendidos</small></span></button>" +
        '<button type="button" data-ir="loja">' + icone("loja") +
          "<span><strong>Gestão da loja</strong><small>Horários, entrega e pagamentos</small></span></button>" +
      "</div></section>";

  $("#g-inicio-copiar").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(linkLoja);
      avisar("Link da loja copiado ✓");
    } catch (e) {
      prompt("Copie o link da sua loja:", linkLoja);
    }
  });
  const btnAssinar = $("#g-inicio-assinar");
  if (btnAssinar) btnAssinar.addEventListener("click", assinar);
  $$("#g-aba-inicio [data-ir]").forEach(b =>
    b.addEventListener("click", () => {
      estado.aba = b.dataset.ir;
      desenharAba();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }));
}

/* ---------- aba Vendas ---------- */
function desenharVendas() {
  const validos = estado.pedidos.filter(p => p.status !== "cancelado");
  const hoje = new Date().toDateString();
  const deHoje = validos.filter(p => new Date(p.data).toDateString() === hoje);
  const soma = lista => lista.reduce((t, p) => t + Number(p.total || 0), 0);
  const delivery = validos.filter(p => p.entrega);
  const caixa = lerCaixa();
  const porPagamento = {};
  validos.forEach(p => {
    const nome = p.pagamento || "Não informado";
    porPagamento[nome] = porPagamento[nome] || { qtd: 0, total: 0 };
    porPagamento[nome].qtd++; porPagamento[nome].total += Number(p.total || 0);
  });
  const itensVendidos = {};
  validos.forEach(p => (p.itens || []).forEach(i => {
    itensVendidos[i.nome] = (itensVendidos[i.nome] || 0) + Number(i.qtd || 1);
  }));
  const topItens = Object.entries(itensVendidos).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const maiorQtd = topItens.length ? topItens[0][1] : 1;
  const kpi = (rotulo, valor, detalhe) =>
    '<div class="g-kpi"><small>' + rotulo + "</small><strong>" + valor +
    "</strong><span>" + detalhe + "</span></div>";
  $("#g-aba-vendas").innerHTML =
    '<div class="g-linha-topo"><h2>Vendas</h2>' +
    '<button type="button" class="g-botao-claro" id="g-atualizar-vendas">' +
    icone("atualizar") + "Atualizar</button></div>" +
    '<div class="g-kpis">' +
      kpi("Vendas de hoje", moeda(soma(deHoje)), deHoje.length + " pedido(s) hoje") +
      kpi("Total no período", moeda(soma(validos)), validos.length + " pedido(s) carregados") +
      kpi("Ticket médio", moeda(validos.length ? soma(validos) / validos.length : 0),
          "por pedido válido") +
      kpi("Caixa", caixa.aberto ? "Aberto" : "Fechado",
          caixa.aberto ? "abriu com " + moeda(caixa.valorInicial) : "abra pelo menu lateral") +
    "</div>" +
    '<div class="g-grade2">' +
    '<section class="g-categoria"><h3 style="margin-bottom:8px">Como os clientes pagam</h3>' +
      '<div class="g-lista-vendas">' +
      (Object.keys(porPagamento).length
        ? Object.entries(porPagamento).sort((a, b) => b[1].total - a[1].total).map(([nome, v]) =>
            '<div class="g-linha-venda"><span>' + esc(nome) + " <small>(" + v.qtd +
            "x)</small></span><strong>" + moeda(v.total) + "</strong></div>").join("")
        : '<p class="g-ajuda">Nenhuma venda ainda.</p>') +
      "</div></section>" +
    '<section class="g-categoria"><h3 style="margin-bottom:8px">Delivery x retirada</h3>' +
      '<div class="g-lista-vendas">' +
        '<div class="g-linha-venda"><span>Delivery</span><strong>' + delivery.length +
          " pedido(s) • " + moeda(soma(delivery)) + "</strong></div>" +
        '<div class="g-linha-venda"><span>Retirada no balcão</span><strong>' +
          (validos.length - delivery.length) + " pedido(s) • " +
          moeda(soma(validos.filter(p => !p.entrega))) + "</strong></div>" +
        '<div class="g-linha-venda"><span>Cancelados</span><strong>' +
          estado.pedidos.filter(p => p.status === "cancelado").length + "</strong></div>" +
      "</div></section></div>" +
    '<section class="g-categoria"><h3 style="margin-bottom:8px">Produtos mais vendidos</h3>' +
      (topItens.length ? topItens.map(([nome, qtd]) =>
        '<div style="margin-bottom:10px"><div class="g-linha-venda" style="border:0;padding:0">' +
        "<span>" + esc(nome) + "</span><strong>" + qtd + "x</strong></div>" +
        '<div class="g-barra"><i style="width:' + Math.round(qtd / maiorQtd * 100) + '%"></i></div></div>'
        ).join("")
        : '<p class="g-ajuda">Quando os pedidos chegarem, o ranking aparece aqui.</p>') +
    "</section>";
  $("#g-atualizar-vendas").addEventListener("click", async () => {
    await abrirLoja(estado.loja.slug);
    avisar("Vendas atualizadas ✓");
  });
}

function desenharLoja() {
  const loja = estado.loja;
  loja.horarios = B.horariosPadrao(loja);
  const cores = loja.cores || (loja.cores = {});
  const campoCor = (chave, rotulo) =>
    '<label class="g-rotulo">' + rotulo + '<input type="color" value="' +
    esc(cores[chave] || "#17100c") + '" data-lcor="' + chave + '"></label>';
  $("#g-aba-loja").innerHTML =
    '<div class="g-linha-topo"><h2>Dados da loja</h2></div>' +
    '<section class="g-categoria">' +
      '<div class="g-interruptores" style="margin:0 0 6px">' +
        '<label class="g-interruptor"><input type="checkbox" data-lcampo="fechadaManual"' +
          (loja.fechadaManual ? " checked" : "") +
          "> Pausar pedidos agora (loja fechada no site)</label>" +
        '<label class="g-interruptor"><input type="checkbox" data-lcampo="aceitarForaDoHorario"' +
          (loja.aceitarForaDoHorario ? " checked" : "") +
          "> Aceitar pedido fora do horário</label>" +
        '<label class="g-interruptor"><input type="checkbox" data-lcampo="demo"' +
          (loja.demo ? " checked" : "") +
          "> Modo demonstração (pedidos vão pro WhatsApp de teste)</label>" +
      "</div>" +
      '<div class="g-grade2" style="margin-top:12px">' +
        '<label class="g-rotulo">Nome da loja<input class="campo" value="' + esc(loja.nome) + '" data-lcampo="nome"></label>' +
        '<label class="g-rotulo">Slogan<input class="campo" value="' + esc(loja.slogan || "") + '" data-lcampo="slogan"></label>' +
        '<label class="g-rotulo">WhatsApp da loja<small>só números, com DDD</small><input class="campo" inputmode="tel" value="' +
          esc(loja.whatsapp || "") + '" data-lcampo="whatsapp"></label>' +
        '<label class="g-rotulo">WhatsApp (como aparece)<input class="campo" value="' +
          esc(loja.whatsappTexto || "") + '" data-lcampo="whatsappTexto"></label>' +
        '<label class="g-rotulo">WhatsApp de teste (demo)<input class="campo" inputmode="tel" value="' +
          esc(loja.demoWhatsapp || "") + '" data-lcampo="demoWhatsapp"></label>' +
        '<label class="g-rotulo">Instagram<input class="campo" value="' + esc(loja.instagram || "") +
          '" placeholder="@sualoja" data-lcampo="instagram"></label>' +
      "</div>" +
      '<label class="g-rotulo" style="margin-top:10px">Endereço<input class="campo" value="' +
        esc(loja.endereco || "") + '" data-lcampo="endereco"></label>' +
    "</section>" +
    '<section class="g-categoria"><h3 style="margin-bottom:6px">Horário de funcionamento</h3>' +
      loja.horarios.map((h, i) =>
        '<div class="g-horario"><span class="dia">' + B.DIAS[h.dia] + "</span>" +
        '<label class="g-interruptor"><input type="checkbox" data-horario="' + i +
          '" data-hcampo="fechado"' + (h.fechado ? " checked" : "") + "> Fechado</label>" +
        '<input class="campo" type="time" value="' + esc(h.abre || "18:00") +
          '" data-horario="' + i + '" data-hcampo="abre"' + (h.fechado ? " disabled" : "") + ">" +
        '<input class="campo" type="time" value="' + esc(h.fecha || "23:00") +
          '" data-horario="' + i + '" data-hcampo="fecha"' + (h.fechado ? " disabled" : "") + ">" +
        "</div>").join("") +
      '<p class="g-ajuda" style="margin-top:8px">No site aparece: <strong id="g-horario-texto">' +
        esc(B.horarioTextoDe(loja.horarios)) + "</strong></p>" +
    "</section>" +
    '<section class="g-categoria"><h3 style="margin-bottom:10px">Pedido e pagamento</h3>' +
      '<div class="g-grade3">' +
        '<label class="g-rotulo">Taxa de entrega fixa (R$)' +
          "<small>só vale se a lista de bairros estiver vazia</small>" +
          '<input class="campo" inputmode="decimal" value="' +
          valorInput(loja.taxaEntrega) + '" data-lnumero="taxaEntrega"></label>' +
        '<label class="g-rotulo">Pedido mínimo (R$)<input class="campo" inputmode="decimal" value="' +
          valorInput(loja.pedidoMinimo) + '" data-lnumero="pedidoMinimo"></label>' +
        '<label class="g-rotulo">Tempo estimado<input class="campo" value="' +
          esc(loja.tempoEntregaTexto || "") + '" placeholder="Ex.: 40 a 60 min" data-lcampo="tempoEntregaTexto"></label>' +
      "</div>" +
      '<span class="rotulo">Taxa de entrega por bairro</span>' +
      '<p class="g-ajuda" style="margin:0 0 10px">Com bairros cadastrados, o cliente ' +
      "escolhe o bairro no checkout e paga a taxa dele. Bairro fora da lista entra como " +
      "“taxa a combinar” (você confirma no WhatsApp). Lista vazia = taxa fixa acima " +
      "pra todo mundo. A lista também aparece em “Mais informações” no site.</p>" +
      '<div id="g-bairros">' +
      ((Array.isArray(loja.bairrosEntrega) ? loja.bairrosEntrega : [])
        .map((b, i) =>
        '<div class="g-bairro-linha">' +
          '<label class="g-rotulo">Bairro<input class="campo" value="' + esc(b.bairro) +
            '" placeholder="Ex.: São Gerardo" data-bairro="' + i + '" data-bcampo="bairro"></label>' +
          '<label class="g-rotulo">Taxa (R$)<input class="campo" inputmode="decimal" value="' +
            valorInput(b.taxa) + '" data-bairro="' + i + '" data-bcampo="taxa"></label>' +
          '<button type="button" class="g-botao-claro perigo" data-remover-bairro="' + i +
            '">Remover</button>' +
        "</div>").join("")) +
      "</div>" +
      '<button type="button" class="g-botao-claro" id="g-adicionar-bairro" ' +
        'style="margin-top:10px">+ Adicionar bairro</button>' +
      '<span class="rotulo">Formas de pagamento aceitas</span><div class="g-interruptores" style="margin-top:0">' +
        PAGAMENTOS_MODELO.map(p =>
          '<label class="g-interruptor"><input type="checkbox" data-pagamento="' + p.id + '"' +
          ((loja.pagamentos || []).some(x => x.id === p.id) ? " checked" : "") + "> " +
          esc(p.nome) + "</label>").join("") +
      "</div>" +
      '<p class="g-ajuda" style="margin-top:10px">Pix desmarcado no Pix online abaixo = ' +
      "Pix manual (cliente paga na confirmação e manda o comprovante).</p>" +
      '<span class="rotulo">Pix online com split (Mercado Pago)</span>' +
      '<div class="g-interruptores" style="margin-top:0">' +
        '<label class="g-interruptor"><input type="checkbox" data-lcampo="pixOnline"' +
          (loja.pixOnline ? " checked" : "") +
          "> Ligar Pix online (QR Code no site + confirmação automática)</label>" +
      "</div>" +
      '<div class="g-grade2" style="margin-top:10px">' +
        '<label class="g-rotulo">Taxa de serviço do Pix (R$ por pedido)' +
          "<small>o cliente paga a mais no Pix; vai pro Tony via split</small>" +
          '<input class="campo" inputmode="decimal" value="' +
          valorInput(loja.taxaServicoPix == null ? 1 : loja.taxaServicoPix) +
          '" data-lnumero="taxaServicoPix"></label>' +
      "</div>" +
      '<p class="g-ajuda" style="margin-top:10px">" + icone("alerta") + "Só ligue depois de seguir o guia ' +
      "(banco/PIX-ONLINE-GUIA.md): conta/aplicação no Mercado Pago, SQL do Pix, " +
      "secrets no Supabase e loja conectada. Ligar antes disso faz o site tentar o " +
      "QR Code, falhar e cair pro WhatsApp (o pedido não trava, mas a taxa entra no total). " +
      "Este campo é editável aqui no painel da loja (dono e admin).</p>" +
    "</section>" +
    '<button type="button" class="botao-principal g-salvar" id="g-salvar-loja">' +
      "<span>Salvar dados da loja</span></button>";
  ligarLoja();
}
function ligarLoja() {
  ligarCamposLoja($("#g-aba-loja"), desenharLoja);
  $("#g-salvar-loja").addEventListener("click", salvarLoja);
}
function ligarCamposLoja(raiz, redesenhar) {
  const loja = estado.loja;
  raiz.oninput = e => {
    const el = e.target;
    if (el.dataset.lcampo)
      loja[el.dataset.lcampo] = el.type === "checkbox" ? el.checked : el.value;
    else if (el.dataset.lnumero) loja[el.dataset.lnumero] = paraNumero(el.value);
    else if (el.dataset.lcor) { loja.cores[el.dataset.lcor] = el.value; aplicarCores(loja); }
    else if (el.dataset.hcampo) {
      const h = loja.horarios[+el.dataset.horario];
      h[el.dataset.hcampo] = el.type === "checkbox" ? el.checked : el.value;
      $("#g-horario-texto").textContent = B.horarioTextoDe(loja.horarios);
    } else if (el.dataset.pagamento) {
      const marcados = $$("[data-pagamento]", raiz)
        .filter(x => x.checked).map(x => x.dataset.pagamento);
      loja.pagamentos = PAGAMENTOS_MODELO.filter(p => marcados.includes(p.id));
    } else if (el.dataset.bcampo) {
      if (!Array.isArray(loja.bairrosEntrega)) loja.bairrosEntrega = [];
      const linhaBairro = loja.bairrosEntrega[+el.dataset.bairro];
      if (linhaBairro)
        linhaBairro[el.dataset.bcampo] =
          el.dataset.bcampo === "taxa" ? paraNumero(el.value) : el.value;
    }
  };
  raiz.onclick = e => {
    const remover = e.target.closest("[data-remover-bairro]");
    if (remover) {
      loja.bairrosEntrega.splice(+remover.dataset.removerBairro, 1);
      redesenhar();
      return;
    }
    if (e.target.closest("#g-adicionar-bairro")) {
      if (!Array.isArray(loja.bairrosEntrega)) loja.bairrosEntrega = [];
      loja.bairrosEntrega.push({ bairro: "", taxa: 0 });
      redesenhar();
      const campos = $$("[data-bcampo='bairro']", $("#g-aba-loja"));
      if (campos.length) campos[campos.length - 1].focus();
    }
  };
  raiz.onchange = async e => {
    const el = e.target;
    if (el.dataset.hcampo === "fechado") redesenhar();
    if (el.dataset.uploadLoja && el.files && el.files[0]) {
      const url = await enviarFoto(el.files[0]);
      if (url) {
        loja[el.dataset.uploadLoja] = url;
        redesenhar();
        avisar("Foto enviada ✓ Não esquece de salvar.");
      }
    }
  };
}
async function salvarLoja() {
  const loja = estado.loja;
  loja.whatsapp = String(loja.whatsapp || "").replace(/\D/g, "");
  if (loja.whatsapp && loja.whatsapp.length >= 10 && !loja.whatsapp.startsWith("55"))
    loja.whatsapp = "55" + loja.whatsapp;
  loja.demoWhatsapp = String(loja.demoWhatsapp || "").replace(/\D/g, "");
  loja.horarios = B.horariosPadrao(loja);
  loja.horarioTexto = B.horarioTextoDe(loja.horarios);
  loja.diasAbertos = loja.horarios.filter(h => !h.fechado).map(h => h.dia);
  const primeiro = loja.horarios.find(h => !h.fechado);
  if (primeiro) {
    loja.horaAbre = parseInt(primeiro.abre, 10);
    loja.horaFecha = parseInt(primeiro.fecha, 10);
  }
  /* bairros: tira linha vazia/duplicada antes de salvar */
  loja.bairrosEntrega = B.bairrosEntregaDe(loja.bairrosEntrega);
  if (loja.instagram && !loja.instagramUrl)
    loja.instagramUrl = "https://www.instagram.com/" +
      loja.instagram.replace(/^@/, "") + "/";
  try {
    if (estado.modo === "demo") {
      B.salvarLojaDemo(loja);
    } else {
      const linha = B.linhaDaLoja(loja);
      let { error } = await B.supabase().from("pedidos_lojas")
        .update(linha).eq("id", loja._id);
      if (error && B.erroColunaPix(error)) {
        /* SQL do Pix ainda não rodado: salva o resto sem as
           colunas novas, em vez de travar o painel */
        ({ error } = await B.supabase().from("pedidos_lojas")
          .update(B.semColunasPix(linha)).eq("id", loja._id));
        if (!error) {
          avisar("Salvo, mas Pix online/bairros precisam dos SQLs " +
            "banco/pix-online.sql e banco/taxa-por-bairro.sql no Supabase.");
          return;
        }
      }
      if (error) throw error;
    }
    $("#g-loja-nome").textContent = loja.nome +
      (estado.modo === "demo" ? " • demonstração local" : "");
    avisar("Dados da loja salvos ✓ Já vale no site" +
      (estado.modo === "demo" ? " (neste aparelho)." : "."));
  } catch (e) {
    console.error(e);
    avisar("Não deu pra salvar: " + (e.message || e));
  }
}


/* ---------- admin: ativar/pausar cada loja ---------- */
const ROTULO_STATUS_LOJA = { rascunho: "Rascunho", ativa: "Ativa", pausada: "Pausada" };
function desenharLojasAdmin() {
  const el = $("#g-aba-lojas");
  if (estado.papel !== "admin") { el.innerHTML = ""; return; }
  const cards = estado.lojas.map(l => {
    const status = l.statusAssinatura || "ativa";
    const manual = l.controleManual === "cortesia" ? "Liberada por cortesia (manual)"
      : l.controleManual === "pausa_manual" ? "Pausada por você (manual)" : "";
    const botao = status === "ativa"
      ? '<button type="button" class="perigo" data-loja-acao="pausar" data-loja-id="' + esc(l._id || "") + '">' + icone("alerta") + "Pausar loja</button>"
      : '<button type="button" class="principal" data-loja-acao="ativar" data-loja-id="' + esc(l._id || "") + '">' + icone("cima") + "Ativar loja</button>";
    const automatico = l.controleManual
      ? '<button type="button" data-loja-acao="automatico" data-loja-id="' + esc(l._id || "") + '">' + icone("atualizar") + "Voltar ao automático</button>" : "";
    return '<article class="g-loja-admin"><div class="g-loja-admin-info">' +
      "<strong>" + esc(l.nome || l.slug) + "</strong>" +
      "<small>" + esc(l.slug) + ".linkeaqui.com.br" +
      (l.segmento ? " • " + esc(l.segmento) : "") + "</small>" +
      '<span class="g-status-loja ' + esc(status) + '">' +
      esc(ROTULO_STATUS_LOJA[status] || status) + "</span>" +
      (manual ? '<span class="g-status-loja manual">' + esc(manual) + "</span>" : "") +
      '</div><div class="g-loja-admin-acoes">' + botao + automatico + "</div></article>";
  }).join("");
  el.innerHTML = "<h2>Lojas</h2>" +
    '<p class="g-ajuda">Só você (admin) vê esta tela. Ativar libera a loja por cortesia, sem depender de pagamento; pausar tira o site do ar e bloqueia pedidos. Loja em controle manual não é mexida pelo pagamento/webhook até você voltar ao automático.</p>' +
    (estado.modo !== "banco"
      ? '<p class="g-ajuda">Na demonstração local os botões ficam desativados.</p>' : "") +
    '<div class="g-lojas-admin">' + (cards || '<p class="g-ajuda">Nenhuma loja ainda.</p>') + "</div>";
  $$("[data-loja-acao]", el).forEach(b => b.addEventListener("click", () =>
    alterarLojaAdmin(b.dataset.lojaId, b.dataset.lojaAcao)));
}
async function alterarLojaAdmin(id, acao) {
  if (estado.papel !== "admin" || estado.modo !== "banco") return;
  const loja = estado.lojas.find(l => String(l._id) === String(id));
  if (!loja) return;
  const textos = {
    ativar: "Ativar " + loja.nome + " por cortesia? O site entra no ar e recebe pedidos sem depender de pagamento, até você pausar ou voltar ao automático.",
    pausar: "Pausar " + loja.nome + "? O site sai do ar e para de receber pedidos, mesmo se a mensalidade estiver paga.",
    automatico: "Voltar " + loja.nome + " ao automático? O status passa a seguir o pagamento de novo (pode pausar no vencimento)."
  };
  if (!confirm(textos[acao])) return;
  const campos = acao === "ativar"
    ? { status_assinatura: "ativa", controle_manual: "cortesia" }
    : acao === "pausar"
    ? { status_assinatura: "pausada", controle_manual: "pausa_manual" }
    : { controle_manual: null };
  const sb = B.supabase();
  let { error } = await sb.from("pedidos_lojas").update(campos).eq("id", loja._id);
  if (error && /controle_manual/.test(error.message || "")) {
    avisar("Rode o SQL 04 no Supabase pra ativar o controle manual.");
    return;
  }
  if (error) { avisar("Não deu pra mudar a loja. Tenta de novo."); return; }
  if (campos.status_assinatura) loja.statusAssinatura = campos.status_assinatura;
  loja.controleManual = campos.controle_manual;
  if (estado.loja && estado.loja.slug === loja.slug) {
    estado.loja.statusAssinatura = loja.statusAssinatura;
    estado.loja.controleManual = loja.controleManual;
  }
  desenharLojasAdmin();
  desenharAvisoAssinatura();
  avisar(loja.nome + ": " + (ROTULO_STATUS_LOJA[loja.statusAssinatura] || loja.statusAssinatura) + " ✓");
}

/* ---------- criar loja nova (admin) ---------- */
async function criarLojaNova() {
  const nome = prompt("Nome da loja nova:");
  if (!nome) return;
  const slug = B.slugify(prompt("Endereço da loja (sem traços):", B.slugify(nome).replace(/-/g, "")) || nome).replace(/-/g, "");
  if (estado.lojas.some(l => l.slug === slug)) {
    avisar("Já existe uma loja com esse slug.");
    return;
  }
  try {
    if (estado.modo === "demo") {
      const nova = lojaNova(nome, slug);
      B.salvarLojaDemo(nova);
      estado.lojas.push({ slug, nome });
    } else {
      const nova = lojaNova(nome, slug);
      const linhaNova = B.linhaDaLoja(nova);
      let { data, error } = await B.supabase().from("pedidos_lojas")
        .insert(linhaNova).select("id, slug, nome").single();
      if (error && B.erroColunaPix(error)) {
        ({ data, error } = await B.supabase().from("pedidos_lojas")
          .insert(B.semColunasPix(linhaNova)).select("id, slug, nome").single());
      }
      if (error) throw error;
      const { error: erroCat } = await B.supabase().from("pedidos_categorias")
        .insert({ loja_id: data.id, slug: "cardapio", nome: "Cardápio",
                  tipo: "simples", ordem: 0 });
      if (erroCat) throw erroCat;
      estado.lojas.push({ _id: data.id, slug: data.slug, nome: data.nome });
    }
    desenharSeletor();
    await abrirLoja(slug);
    estado.aba = "loja";
    desenharAba();
    avisar("Loja criada ✓ Complete os dados e o cardápio dela.");
  } catch (e) {
    console.error(e);
    avisar("Não deu pra criar a loja: " + (e.message || e));
  }
}


/* ---------- fluxo real: rascunho, assinatura, pausada ---------- */
const CORES_MONTAR = ["#7c3aed", "#e23b2e", "#f97316", "#eab308", "#16a34a",
  "#84cc16", "#2563eb", "#1e3a8a", "#ec4899", "#d946ef", "#92400e", "#111827"];
let corMontar = CORES_MONTAR[0];

function linkAssinatura() {
  const cfg = (typeof ASSINATURA !== "undefined") ? ASSINATURA : {};
  if (cfg.LINK_PLANO_MP) {
    const sep = cfg.LINK_PLANO_MP.includes("?") ? "&" : "?";
    /* external_reference = id da loja: é assim que o webhook
       sabe qual loja liberar quando o pagamento confirma */
    return cfg.LINK_PLANO_MP + sep + "external_reference=" +
      encodeURIComponent(estado.loja && estado.loja._id || "");
  }
  const whats = cfg.WHATSAPP_SUPORTE || "5585988503286";
  return "https://wa.me/" + whats + "?text=" + encodeURIComponent(
    "Olá! Quero assinar o LinkeAqui (R$ 79,90/mês) pra liberar minha loja " +
    ((estado.loja && estado.loja.nome) || "") + " (" +
    ((estado.loja && estado.loja.slug) || "") + ".linkeaqui.com.br).");
}
function assinar() {
  /* pagamento dentro do site (cartão/Pix, igual à simulação);
     o link externo só fica de reserva se a tela não carregar */
  if (window.PagamentoLinkeAqui) { window.PagamentoLinkeAqui.abrir(); return; }
  window.open(linkAssinatura(), "_blank", "noopener");
}

function desenharAvisoAssinatura() {
  const caixa = $("#g-aviso-assinatura");
  const loja = estado.loja;
  if (!caixa || estado.modo !== "banco" || estado.papel === "admin" ||
      !loja || loja.statusAssinatura !== "rascunho") {
    if (caixa) caixa.hidden = true;
    return;
  }
  caixa.innerHTML = icone("alerta") +
    "<p><strong>Sua loja está em rascunho.</strong> Monte o cardápio à vontade; " +
    "pra publicar em <strong>" + esc(loja.slug) + ".linkeaqui.com.br</strong> e " +
    "começar a receber pedidos, assine o plano.</p>" +
    '<div class="g-aviso-botoes">' +
    '<button type="button" id="g-aviso-montar">Montar minha loja</button>' +
    '<button type="button" class="principal" id="g-aviso-assinar">Assinar — R$ 79,90/mês</button>' +
    "</div>";
  caixa.hidden = false;
  $("#g-aviso-montar").addEventListener("click", abrirMontarLoja);
  $("#g-aviso-assinar").addEventListener("click", assinar);
}

function abrirMontarLoja() {
  const loja = estado.loja || {};
  $("#g-montar-nome").value = loja.nome && loja.nome !== "Minha loja" ? loja.nome : "";
  const seg = loja.segmento || "Pizzaria";
  const conhecidos = ["Pizzaria", "Hamburgueria", "Açaí"];
  $("#g-montar-segmento").value = conhecidos.includes(seg) ? seg : "Outros";
  $("#g-montar-outro").value = conhecidos.includes(seg) ? "" : seg;
  $("#g-montar-outro-linha").hidden = $("#g-montar-segmento").value !== "Outros";
  $("#g-montar-endereco").value =
    loja.slug && !/^loja-[a-f0-9]{8}$/.test(loja.slug) ? loja.slug : "";
  $("#g-montar-endereco-status").textContent = "";
  $("#g-montar-erro").hidden = true;
  corMontar = (loja.cores && loja.cores.primaria) || CORES_MONTAR[0];
  $("#g-montar-cores").innerHTML = CORES_MONTAR.map(c =>
    '<button type="button" class="g-montar-cor' +
    (c === corMontar ? " selecionada" : "") + '" data-cor="' + c +
    '" style="background:' + c + '" aria-label="Cor ' + c + '"></button>').join("") +
    '<input type="color" class="g-montar-cor" id="g-montar-cor-personalizada" value="' +
    esc(corMontar) + '" aria-label="Cor personalizada">';
  $$("#g-montar-cores .g-montar-cor[data-cor]").forEach(b =>
    b.addEventListener("click", () => {
      corMontar = b.dataset.cor;
      $$("#g-montar-cores .g-montar-cor").forEach(x =>
        x.classList.toggle("selecionada", x === b));
    }));
  $("#g-montar-cor-personalizada").addEventListener("input", e => {
    corMontar = e.target.value;
    $$("#g-montar-cores .g-montar-cor[data-cor]").forEach(x =>
      x.classList.remove("selecionada"));
  });
  mostrarTela("montar");
}

let timerEndereco = null;
function conferirEndereco() {
  const campo = $("#g-montar-endereco");
  const status = $("#g-montar-endereco-status");
  const slug = B.slugify(campo.value).replace(/-/g, "");
  clearTimeout(timerEndereco);
  if (!campo.value.trim()) { status.textContent = ""; return; }
  if (slug !== campo.value.trim().toLowerCase()) campo.value = slug;
  if (estado.loja && slug === estado.loja.slug) {
    status.textContent = "Esse já é o endereço da sua loja.";
    return;
  }
  status.textContent = "Conferindo disponibilidade...";
  timerEndereco = setTimeout(async () => {
    try {
      const { data, error } = await B.supabase()
        .rpc("linkeaqui_slug_disponivel", { p_slug: slug });
      if (error) throw error;
      status.textContent = data
        ? "Endereço livre: " + slug + ".linkeaqui.com.br"
        : "Esse endereço já está em uso ou é reservado. Escolha outro.";
    } catch (e) {
      status.textContent = "";
    }
  }, 450);
}

async function salvarMontagem() {
  const erro = $("#g-montar-erro");
  erro.hidden = true;
  const nome = $("#g-montar-nome").value.trim();
  const segmentoSel = $("#g-montar-segmento").value;
  const segmento = segmentoSel === "Outros"
    ? $("#g-montar-outro").value.trim() : segmentoSel;
  const slug = B.slugify($("#g-montar-endereco").value).replace(/-/g, "");
  if (!nome) { erro.textContent = "Conta pra gente o nome da sua loja."; erro.hidden = false; return; }
  if (!segmento) { erro.textContent = "Escolha o segmento da sua loja."; erro.hidden = false; return; }
  if (!$("#g-montar-endereco").value.trim()) {
    erro.textContent = "Escolha o endereço da loja (nomedaloja.linkeaqui.com.br).";
    erro.hidden = false; return;
  }
  const botao = $("#g-montar-salvar");
  botao.disabled = true;
  try {
    const sb = B.supabase();
    if (slug !== estado.loja.slug) {
      const { error } = await sb.rpc("definir_endereco_loja",
        { p_loja_id: estado.loja._id, p_slug: slug });
      if (error) throw error;
    }
    const cores = Object.assign({}, estado.loja.cores || {}, { primaria: corMontar });
    let { error } = await sb.from("pedidos_lojas")
      .update({ nome, segmento, cores }).eq("id", estado.loja._id);
    if (error && /segmento/.test(error.message || "")) {
      ({ error } = await sb.from("pedidos_lojas")
        .update({ nome, cores }).eq("id", estado.loja._id));
    }
    if (error) throw error;
    estado.lojas = await carregarLojasBanco(sb);
    desenharSeletor();
    mostrarTela("painel");
    estado.aba = "cardapio";
    await abrirLoja(slug);
    avisar("Loja montada ✓ Agora monte o cardápio e assine pra publicar.");
  } catch (e) {
    erro.textContent = "Não deu pra salvar: " + (e.message || e);
    erro.hidden = false;
  } finally {
    botao.disabled = false;
  }
}

/* ---------- início / login ---------- */
/* Uma tela por vez: "carregando", "login" ou "painel" — nunca duas juntas */
function mostrarTela(tela) {
  $("#g-carregando").hidden = tela !== "carregando";
  $("#g-login").hidden = tela !== "login";
  $("#g-montar").hidden = tela !== "montar";
  $("#g-pausada").hidden = tela !== "pausada";
  const pag = $("#g-pagamento");
  if (pag) pag.hidden = tela !== "pagamento";
  $("#g-app").hidden = tela !== "painel";
}
async function iniciarPainel() {
  aplicarCores(LOJA);
  $$(".g-aba").forEach(b => b.addEventListener("click", () => {
    estado.aba = b.dataset.aba;
    desenharAba();
  }));
  $("#g-seletor-loja").addEventListener("change", e => abrirLoja(e.target.value));
  $("#g-nova-loja").addEventListener("click", criarLojaNova);
  $("#g-sair").addEventListener("click", async () => {
    if (estado.modo === "banco") await B.supabase().auth.signOut();
    location.reload();
  });
  $("#g-entrar").addEventListener("click", entrar);
  const btnGoogle = $("#g-entrar-google");
  if (btnGoogle) btnGoogle.addEventListener("click", entrarComGoogle);
  ligarCaixa();
  $("#g-montar-segmento").addEventListener("change", e => {
    $("#g-montar-outro-linha").hidden = e.target.value !== "Outros";
  });
  $("#g-montar-endereco").addEventListener("input", conferirEndereco);
  $("#g-montar-salvar").addEventListener("click", salvarMontagem);
  $("#g-montar-depois").addEventListener("click", () => mostrarTela("painel"));
  $("#g-pausada-regularizar").addEventListener("click", assinar);
  $("#g-pausada-verificar").addEventListener("click", async () => {
    mostrarTela("carregando");
    await entrarComSessao();
  });
  $("#g-pausada-sair").addEventListener("click", async () => {
    if (estado.modo === "banco") await B.supabase().auth.signOut();
    location.reload();
  });
  $("#g-busca-menu").addEventListener("input", e => {
    const termo = e.target.value.trim().toLowerCase()
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    $$(".g-menu .g-aba").forEach(b => {
      b.hidden = !!termo && !(b.dataset.busca || "").includes(termo) &&
        !b.textContent.toLowerCase().includes(termo);
    });
  });
  $("#g-senha").addEventListener("keydown", e => { if (e.key === "Enter") entrar(); });

  if (estado.modo === "demo") {
    estado.papel = "admin"; // demo local: testa tudo, inclusive criar loja
    $("#selo-demo-gestao").hidden = false;
    document.body.classList.add("com-demo");
    estado.lojas = B.slugsDemo(LOJA).map(slug => {
      const salva = B.lojaDemoSalva(slug);
      return { slug, nome: (salva && salva.nome) ||
        (slug === LOJA.slug ? LOJA.nome : slug) };
    });
    desenharSeletor();
    mostrarTela("painel");
    await abrirLoja(B.slugPedido(LOJA));
    return;
  }

  mostrarTela("carregando");
  const sb = B.supabase();
  if (!sb) {
    mostrarTela("login");
    const erro = $("#g-login-erro");
    erro.textContent =
      "Banco configurado, mas a biblioteca do Supabase não carregou. Confira a internet.";
    erro.hidden = false;
    return;
  }
  let data = null;
  try {
    const resp = await Promise.race([
      sb.auth.getSession(),
      new Promise((_, rej) => setTimeout(() => rej(new Error("tempo esgotado")), 8000))
    ]);
    data = resp.data;
  } catch (e) {
    console.warn("Sessão não carregou:", e);
  }
  if (data && data.session) {
    estado.usuario = data.session.user;
    await entrarComSessao();
  } else {
    mostrarTela("login");
  }
}
async function entrarComGoogle() {
  const erro = $("#g-login-erro");
  erro.hidden = true;
  const { error } = await B.supabase().auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: location.origin + location.pathname }
  });
  if (error) {
    erro.textContent = "Login com Google ainda não está ativado. " +
      "Entre com email e senha por enquanto.";
    erro.hidden = false;
  }
}
async function entrar() {
  const erro = $("#g-login-erro");
  erro.hidden = true;
  const { data, error } = await B.supabase().auth.signInWithPassword({
    email: $("#g-email").value.trim(),
    password: $("#g-senha").value
  });
  if (error) {
    erro.textContent = "Não deu pra entrar: " + error.message;
    erro.hidden = false;
    return;
  }
  estado.usuario = data.user;
  mostrarTela("carregando");
  await entrarComSessao();
}
async function entrarComSessao() {
  try {
    const sb = B.supabase();
    /* nunca fica preso no "Carregando" (tela branca): se o banco
       não responder em 12s, volta pro login com aviso */
    estado.lojas = await Promise.race([
      carregarLojasBanco(sb),
      new Promise((_, rej) => setTimeout(
        () => rej(new Error("o banco demorou pra responder")), 12000))
    ]);
    $("#g-sair").hidden = false;
    if (!estado.lojas.length && estado.papel !== "admin") {
      /* conta nova: a loja nasce sozinha em rascunho, vinculada
         ao dono — sem cair no erro de "não vinculado" */
      const { error } = await sb.rpc("garantir_minha_loja");
      if (error) throw error;
      estado.lojas = await carregarLojasBanco(sb);
    }
    if (!estado.lojas.length) {
      mostrarTela("login");
      const erro = $("#g-login-erro");
      erro.textContent = estado.papel === "admin"
        ? "Nenhuma loja cadastrada ainda."
        : "Não conseguimos criar sua loja agora. Tente entrar de novo.";
      erro.hidden = false;
      return;
    }
    desenharSeletor();
    mostrarTela("painel");
    const slugInicial = estado.lojas.some(l => l.slug === B.slugPedido(LOJA))
      ? B.slugPedido(LOJA) : estado.lojas[0].slug;
    await abrirLoja(slugInicial);
    /* primeira vez (rascunho sem nome/segmento): já abre o montar */
    if (estado.papel !== "admin" && estado.loja &&
        estado.loja.statusAssinatura === "rascunho" &&
        (!estado.loja.segmento || estado.loja.nome === "Minha loja")) {
      abrirMontarLoja();
    }
  } catch (e) {
    console.error(e);
    mostrarTela("login");
    const erro = $("#g-login-erro");
    erro.textContent = "Erro ao carregar suas lojas: " + (e.message || e);
    erro.hidden = false;
  }
}
document.addEventListener("DOMContentLoaded", iniciarPainel);
