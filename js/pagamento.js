/* ============================================================
   PAGAMENTO DA ASSINATURA DENTRO DO SITE (igual à simulação)
   - Cartão: CardForm oficial do MercadoPago.js tokeniza no
     navegador (número/CVV nunca passam pelo nosso servidor
     nem ficam salvos). O token de uso único vai pra Edge
     Function "linkeaqui-assinatura-cartao", que cria a
     assinatura no plano existente com external_reference =
     id da loja.
   - Pix: a Edge Function "linkeaqui-assinatura-pix" gera a
     cobrança da mensalidade (QR Code + copia e cola) e o
     webhook libera a loja quando o Pix confirma.
   - A tela só mostra "loja liberada" depois de conferir o
     status no banco (polling), nunca só pelo clique.
   Depende dos globais de gestao.js (estado, $, esc, moeda,
   mostrarTela, abrirLoja) e de ASSINATURA em config-banco.js.
   ============================================================ */
"use strict";

const PagamentoLinkeAqui = (() => {
  const VALOR = 79.90;
  let cardForm = null;
  let sdkPromise = null;
  let timerPoll = null;
  let processando = false;

  const cfg = () => (typeof ASSINATURA !== "undefined") ? ASSINATURA : {};
  const loja = () => estado.loja || {};

  const ICONE = {
    cartao: '<svg class="g-icone" viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm-1 4v3h20V9H2zm3 6v2h6v-2H5z"/></svg>',
    pix: '<svg class="g-icone" viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M12 1.8 22.2 12 12 22.2 1.8 12 12 1.8zm0 4.4L6.2 12l5.8 5.8L17.8 12 12 6.2zm0 3.4 2.4 2.4-2.4 2.4L9.6 12 12 9.6z"/></svg>',
    cadeado: '<svg class="g-icone" viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M12 2a5 5 0 0 1 5 5v3h2a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V11a1 1 0 0 1 1-1h2V7a5 5 0 0 1 5-5zm0 3a2 2 0 0 0-2 2v3h4V7a2 2 0 0 0-2-2zm0 9a2.2 2.2 0 0 0-1 4.2V20h2v-1.8A2.2 2.2 0 0 0 12 14z"/></svg>',
    check: '<svg class="g-icone" viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-1.2 14.6L6 11.8l1.8-1.8 3 3 6.4-6.4L19 8.4l-8.2 8.2z"/></svg>',
    voltar: '<svg class="g-icone" viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M20 11H8.8l4.6-4.6L12 5l-7 7 7 7 1.4-1.4L8.8 13H20v-2z"/></svg>'
  };

  function pararPoll() {
    if (timerPoll) { clearInterval(timerPoll); timerPoll = null; }
  }
  function desmontarCartao() {
    if (cardForm) {
      try { cardForm.unmount(); } catch (e) { /* já desmontado */ }
      cardForm = null;
    }
  }
  function fechar() {
    pararPoll();
    desmontarCartao();
    processando = false;
    if (loja().statusAssinatura === "pausada" && estado.papel !== "admin") {
      $("#g-pausada-nome").textContent = loja().nome || "sua loja";
      mostrarTela("pausada");
    } else {
      mostrarTela("painel");
    }
  }

  /* ---------- estrutura da tela ---------- */
  function desenhar() {
    const l = loja();
    const regularizando = l.statusAssinatura === "pausada";
    $("#g-pagamento").innerHTML =
      '<button type="button" class="g-pag-voltar" id="g-pag-voltar">' +
        ICONE.voltar + "<span>Voltar</span></button>" +
      '<div class="g-logo-login">linke<span>aqui</span></div>' +
      "<h2>" + (regularizando ? "Regularizar assinatura" : "Assinar o LinkeAqui") + "</h2>" +
      '<div class="g-pag-resumo">' +
        '<div><strong>LinkeAqui — site + gestão</strong>' +
        "<small>Site de pedidos + painel da loja <b>" + esc(l.nome || "") + "</b>" +
        (l.slug ? " • " + esc(l.slug) + ".linkeaqui.com.br" : "") +
        "<br>Sem comissão sobre as vendas. Cancele quando quiser.</small></div>" +
        '<div class="g-pag-preco">' + moeda(VALOR) + "<small>/mês</small></div>" +
      "</div>" +
      '<div class="g-pag-abas" role="tablist" aria-label="Forma de pagamento">' +
        '<button type="button" role="tab" class="g-pag-aba ativa" id="g-pag-aba-cartao">' +
          ICONE.cartao + "<span>Cartão</span></button>" +
        '<button type="button" role="tab" class="g-pag-aba" id="g-pag-aba-pix">' +
          ICONE.pix + "<span>Pix</span></button>" +
      "</div>" +
      '<div id="g-pag-corpo"></div>' +
      '<p class="g-pag-seguro">' + ICONE.cadeado +
        "<span>Pagamento processado pelo Mercado Pago. Os dados do cartão " +
        "não passam pelo LinkeAqui e não ficam salvos.</span></p>";
    $("#g-pag-voltar").addEventListener("click", fechar);
    $("#g-pag-aba-cartao").addEventListener("click", () => trocarAba("cartao"));
    $("#g-pag-aba-pix").addEventListener("click", () => trocarAba("pix"));
    trocarAba("cartao");
  }

  function trocarAba(aba) {
    pararPoll();
    desmontarCartao();
    processando = false;
    $("#g-pag-aba-cartao").classList.toggle("ativa", aba === "cartao");
    $("#g-pag-aba-pix").classList.toggle("ativa", aba === "pix");
    if (aba === "cartao") desenharCartao(); else desenharPix();
  }

  function erroHtml(id) {
    return '<p class="erro-texto" id="' + id + '" hidden></p>';
  }
  function mostrarErro(id, texto) {
    const el = document.getElementById(id);
    if (el) { el.textContent = texto; el.hidden = !texto; }
  }

  /* ---------- cartão (CardForm oficial, token no navegador) ---------- */
  function carregarSdk() {
    if (window.MercadoPago) return Promise.resolve();
    if (!sdkPromise) {
      sdkPromise = new Promise((resolve, reject) => {
        const s = document.createElement("script");
        s.src = "https://sdk.mercadopago.com/js/v2";
        s.onload = resolve;
        s.onerror = () => reject(new Error("Não deu pra carregar o Mercado Pago. Confira a internet."));
        document.head.appendChild(s);
      });
    }
    return sdkPromise;
  }

  function desenharCartao() {
    const corpo = $("#g-pag-corpo");
    if (!cfg().MP_PUBLIC_KEY) {
      corpo.innerHTML =
        '<p class="g-ajuda">O pagamento por cartão dentro do site ainda está ' +
        "sendo ligado. Enquanto isso, você pode pagar pelo Pix aqui do lado" +
        (cfg().LINK_PLANO_MP
          ? ' ou <a href="' + esc(cfg().LINK_PLANO_MP) +
            '" target="_blank" rel="noopener">assinar pela página do Mercado Pago</a>.'
          : ".") + "</p>";
      return;
    }
    const email = (estado.usuario && estado.usuario.email) || "";
    corpo.innerHTML =
      '<form id="g-pag-form-cartao" autocomplete="on">' +
        '<label class="rotulo">Número do cartão</label>' +
        '<div id="g-pag-numero" class="g-pag-campo-seguro"></div>' +
        '<div class="g-pag-grade2">' +
          "<div><label class=\"rotulo\">Validade</label>" +
          '<div id="g-pag-validade" class="g-pag-campo-seguro"></div></div>' +
          "<div><label class=\"rotulo\">Código de segurança</label>" +
          '<div id="g-pag-cvv" class="g-pag-campo-seguro"></div></div>' +
        "</div>" +
        '<label class="rotulo" for="g-pag-titular">Nome do titular (como no cartão)</label>' +
        '<input class="campo" id="g-pag-titular" type="text" autocomplete="cc-name">' +
        '<div class="g-pag-grade2">' +
          '<div><label class="rotulo" for="g-pag-doc-tipo">Documento</label>' +
          '<select class="campo" id="g-pag-doc-tipo"></select></div>' +
          '<div><label class="rotulo" for="g-pag-doc-numero">Número do documento</label>' +
          '<input class="campo" id="g-pag-doc-numero" type="text" inputmode="numeric"></div>' +
        "</div>" +
        '<label class="rotulo" for="g-pag-email">Email</label>' +
        '<input class="campo" id="g-pag-email" type="email" autocomplete="email" value="' +
          esc(email) + '">' +
        /* campos de ciclo de vida do CardForm (banco emissor/parcelas):
           assinatura é sempre à vista, ficam ocultos */
        '<select id="g-pag-emissor" hidden aria-hidden="true"></select>' +
        '<select id="g-pag-parcelas" hidden aria-hidden="true"></select>' +
        erroHtml("g-pag-cartao-erro") +
        '<button type="submit" class="botao-principal" id="g-pag-pagar-cartao">' +
          "<span>Assinar por " + moeda(VALOR) + "/mês</span></button>" +
        '<p class="g-ajuda">Cobrança mensal automática no cartão. ' +
        "Você pode cancelar quando quiser.</p>" +
      "</form>";
    montarCardForm();
  }

  async function montarCardForm() {
    try {
      await carregarSdk();
      if (!$("#g-pag-form-cartao")) return; // trocou de aba no meio
      const mp = new window.MercadoPago(cfg().MP_PUBLIC_KEY, { locale: "pt-BR" });
      cardForm = mp.cardForm({
        amount: String(VALOR),
        iframe: true,
        form: {
          id: "g-pag-form-cartao",
          cardNumber: { id: "g-pag-numero", placeholder: "0000 0000 0000 0000" },
          expirationDate: { id: "g-pag-validade", placeholder: "MM/AA" },
          securityCode: { id: "g-pag-cvv", placeholder: "CVV" },
          cardholderName: { id: "g-pag-titular", placeholder: "Nome do titular" },
          issuer: { id: "g-pag-emissor", placeholder: "Banco emissor" },
          installments: { id: "g-pag-parcelas", placeholder: "Parcelas" },
          identificationType: { id: "g-pag-doc-tipo", placeholder: "Tipo de documento" },
          identificationNumber: { id: "g-pag-doc-numero", placeholder: "CPF ou CNPJ" },
          cardholderEmail: { id: "g-pag-email", placeholder: "seu@email.com" }
        },
        callbacks: {
          onFormMounted: erro => {
            if (erro) mostrarErro("g-pag-cartao-erro",
              "Não deu pra abrir o formulário do cartão. Recarregue a página e tente de novo.");
          },
          onSubmit: async evento => {
            evento.preventDefault();
            if (processando) return;
            const dados = cardForm.getCardFormData();
            if (!dados || !dados.token) {
              mostrarErro("g-pag-cartao-erro",
                "Confira os dados do cartão e tente de novo.");
              return;
            }
            await enviarCartao(dados.token, dados.cardholderEmail);
          },
          onError: erros => {
            const primeiro = Array.isArray(erros) && erros[0];
            if (primeiro && primeiro.message) {
              mostrarErro("g-pag-cartao-erro",
                "Confira os dados do cartão: " + primeiro.message);
            }
          }
        }
      });
    } catch (e) {
      mostrarErro("g-pag-cartao-erro", e.message || String(e));
    }
  }

  async function chamarFuncao(nome, corpo) {
    const sb = B.supabase();
    const { data, error } = await sb.functions.invoke(nome, { body: corpo });
    if (error) {
      let detalhe = "";
      try {
        const resp = error.context;
        if (resp && typeof resp.json === "function") {
          const j = await resp.json();
          detalhe = (j && (j.erro || j.message)) || "";
          if (j && j.codigo) detalhe += " (código " + j.codigo + ")";
        }
      } catch (e) { /* sem detalhe */ }
      throw new Error(detalhe || error.message ||
        "Não deu pra falar com o servidor de pagamento.");
    }
    if (data && data.erro) throw new Error(data.erro);
    return data || {};
  }

  async function enviarCartao(token, email) {
    processando = true;
    mostrarErro("g-pag-cartao-erro", "");
    const botao = $("#g-pag-pagar-cartao");
    if (botao) { botao.disabled = true; botao.innerHTML = "<span>Processando...</span>"; }
    try {
      const r = await chamarFuncao("linkeaqui-assinatura-cartao", {
        loja_id: loja()._id,
        card_token_id: token,
        payer_email: email || (estado.usuario && estado.usuario.email) || ""
      });
      if (r.status === "ativa") { await confirmarLiberacao(); return; }
      /* assinatura criada mas aguardando a 1ª cobrança confirmar */
      desenharProcessando("Assinatura criada. Aguardando a confirmação " +
        "da primeira cobrança no cartão...");
      aguardarLiberacao(90);
    } catch (e) {
      processando = false;
      if (botao) {
        botao.disabled = false;
        botao.innerHTML = "<span>Assinar por " + moeda(VALOR) + "/mês</span>";
      }
      mostrarErro("g-pag-cartao-erro",
        (e.message || String(e)) +
        " Nenhuma cobrança foi feita. Confira o cartão ou pague pelo Pix.");
    }
  }

  /* ---------- Pix (cobrança da mensalidade gerada no servidor) ---------- */
  function desenharPix() {
    $("#g-pag-corpo").innerHTML =
      '<p class="g-ajuda">Gere o Pix da mensalidade e pague no app do seu ' +
      "banco. Assim que confirmar, sua loja é liberada na hora — sem sair " +
      "desta tela.</p>" +
      '<label class="rotulo" for="g-pag-pix-doc">CPF ou CNPJ de quem vai pagar</label>' +
      '<input class="campo" id="g-pag-pix-doc" type="text" inputmode="numeric" ' +
        'autocomplete="off" placeholder="Só números">' +
      erroHtml("g-pag-pix-erro") +
      '<button type="button" class="botao-principal" id="g-pag-gerar-pix">' +
        "<span>Gerar Pix de " + moeda(VALOR) + "</span></button>" +
      '<p class="g-ajuda">No Pix a mensalidade é gerada aqui todo mês: ' +
      "quando vencer, você volta nesta tela e gera um novo Pix pra " +
      "continuar no ar. No cartão, a cobrança é automática.</p>";
    $("#g-pag-gerar-pix").addEventListener("click", gerarPix);
  }

  async function gerarPix() {
    if (processando) return;
    processando = true;
    mostrarErro("g-pag-pix-erro", "");
    const botao = $("#g-pag-gerar-pix");
    botao.disabled = true;
    botao.innerHTML = "<span>Gerando Pix...</span>";
    try {
      const docEl = document.getElementById("g-pag-pix-doc");
      const documento = docEl ? docEl.value.replace(/\D/g, "") : "";
      if (documento && documento.length !== 11 && documento.length !== 14) {
        throw new Error("Confira o CPF/CNPJ: ele precisa ter 11 ou 14 números.");
      }
      const r = await chamarFuncao("linkeaqui-assinatura-pix", {
        loja_id: loja()._id,
        documento: documento
      });
      if (r.status === "ativa") { await confirmarLiberacao(); return; }
      desenharPixGerado(r);
      aguardarLiberacao(600);
    } catch (e) {
      processando = false;
      botao.disabled = false;
      botao.innerHTML = "<span>Gerar Pix de " + moeda(VALOR) + "</span>";
      mostrarErro("g-pag-pix-erro", e.message || String(e));
    }
  }

  function desenharPixGerado(r) {
    const expira = r.expira_em
      ? new Date(r.expira_em).toLocaleTimeString("pt-BR",
          { hour: "2-digit", minute: "2-digit" })
      : "";
    $("#g-pag-corpo").innerHTML =
      '<div class="g-pag-pix">' +
        (r.qr_code_base64
          ? '<img class="g-pag-qr" alt="QR Code do Pix" src="data:image/png;base64,' +
            esc(r.qr_code_base64) + '">'
          : "") +
        '<p class="g-ajuda"><strong>Aguardando o pagamento de ' + moeda(VALOR) +
        ".</strong> Escaneie o QR Code ou use o copia e cola" +
        (expira ? " (vale até às " + expira + ")" : "") +
        ". A liberação é automática.</p>" +
        '<label class="rotulo" for="g-pag-pix-codigo">Pix copia e cola</label>' +
        '<textarea class="campo g-pag-pix-codigo" id="g-pag-pix-codigo" readonly rows="3">' +
          esc(r.qr_code || "") + "</textarea>" +
        '<button type="button" class="g-google" id="g-pag-pix-copiar">Copiar código Pix</button>' +
        '<button type="button" class="botao-principal" id="g-pag-pix-verificar">' +
          "<span>Já paguei, verificar</span></button>" +
        erroHtml("g-pag-pix-erro") +
      "</div>";
    $("#g-pag-pix-copiar").addEventListener("click", async () => {
      const campo = $("#g-pag-pix-codigo");
      campo.select();
      try {
        await navigator.clipboard.writeText(campo.value);
        avisar("Código Pix copiado ✓");
      } catch (e) {
        document.execCommand("copy");
        avisar("Código Pix copiado ✓");
      }
    });
    $("#g-pag-pix-verificar").addEventListener("click", async () => {
      if (await conferirStatus()) { await confirmarLiberacao(); return; }
      mostrarErro("g-pag-pix-erro",
        "Ainda não confirmou por aqui. Se você já pagou, aguarde alguns " +
        "segundos e verifique de novo — a liberação é automática.");
    });
  }

  /* ---------- confirmação: status conferido no banco ---------- */
  async function conferirStatus() {
    try {
      const { data, error } = await B.supabase()
        .from("pedidos_lojas")
        .select("status_assinatura, proxima_cobranca")
        .eq("id", loja()._id).single();
      if (error || !data) return false;
      if (data.status_assinatura === "ativa") {
        estado.loja.statusAssinatura = "ativa";
        estado.loja.proximaCobranca = data.proxima_cobranca || null;
        return true;
      }
      return false;
    } catch (e) { return false; }
  }

  function aguardarLiberacao(segundos) {
    pararPoll();
    const limite = Date.now() + segundos * 1000;
    timerPoll = setInterval(async () => {
      if (await conferirStatus()) { await confirmarLiberacao(); return; }
      if (Date.now() > limite) {
        pararPoll();
        processando = false;
        const corpo = $("#g-pag-corpo");
        if (corpo && !$("#g-pag-pix-verificar")) {
          corpo.innerHTML =
            '<p class="g-ajuda">A confirmação ainda não chegou. Se o ' +
            "pagamento foi aprovado, a loja libera sozinha em instantes — " +
            "volte ao painel e confira. Se foi recusado, tente outro " +
            "cartão ou pague pelo Pix.</p>" +
            '<button type="button" class="botao-principal" id="g-pag-voltar-painel">' +
              "<span>Voltar ao painel</span></button>";
          $("#g-pag-voltar-painel").addEventListener("click", fechar);
        }
      }
    }, 4000);
  }

  function desenharProcessando(texto) {
    desmontarCartao();
    $("#g-pag-corpo").innerHTML =
      '<div class="g-pag-processando" role="status">' +
        '<span class="g-pag-girando" aria-hidden="true"></span>' +
        "<p>" + esc(texto) + "</p></div>";
  }

  async function confirmarLiberacao() {
    pararPoll();
    desmontarCartao();
    processando = false;
    const l = loja();
    const proxima = l.proximaCobranca
      ? new Date(l.proximaCobranca).toLocaleDateString("pt-BR")
      : "";
    $("#g-pag-corpo").innerHTML =
      '<div class="g-pag-sucesso">' +
        '<span class="g-pag-sucesso-icone">' + ICONE.check + "</span>" +
        "<h3>Pagamento confirmado — loja liberada!</h3>" +
        "<p>Sua loja já está no ar" +
        (l.slug ? " em <strong>" + esc(l.slug) + ".linkeaqui.com.br</strong>" : "") +
        " e o painel está completo." +
        (proxima ? "<br>Próxima cobrança: <strong>" + proxima + "</strong>." : "") +
        "</p>" +
        '<button type="button" class="botao-principal" id="g-pag-ir-painel">' +
          "<span>Ir para o painel</span></button>" +
      "</div>";
    $("#g-pag-ir-painel").addEventListener("click", async () => {
      mostrarTela("painel");
      await abrirLoja(l.slug);
    });
  }

  function abrir() {
    if (estado.modo !== "banco" || !loja()._id) {
      avisar("Entre na sua conta pra assinar.");
      return;
    }
    desenhar();
    mostrarTela("pagamento");
    window.scrollTo(0, 0);
  }

  return { abrir, fechar };
})();

window.PagamentoLinkeAqui = PagamentoLinkeAqui;
