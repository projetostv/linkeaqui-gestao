/* ============================================================
   CONFIGURAÇÃO DO BANCO (Supabase) — UM LUGAR SÓ
   ============================================================
   Enquanto SUPABASE_URL e SUPABASE_ANON_KEY estiverem vazios,
   o site e o painel (gestao.html) funcionam em MODO DEMO LOCAL:
   dados do js/loja.js + edições salvas só neste aparelho.

   Pra ligar o banco de verdade (passo a passo no README.md):
   1. Rode banco/supabase-pedidos.sql no projeto Supabase escolhido.
   2. Cole abaixo a URL do projeto e a chave "anon public"
      (Settings → API no painel do Supabase).
   3. slugPadrao = slug da loja deste site (ex.: "pizzaria-o-carioca").
      Também dá pra abrir o site com ?loja=<slug> na URL.

   ⚠️ NUNCA cole aqui a chave "service_role": ela ignora todas as
   travas de segurança. A chave certa é a "anon public" — quem
   protege os dados são as políticas RLS do SQL.               */
const BANCO = {
  SUPABASE_URL: "https://bokhlfcelptvfergneae.supabase.co",      // ex.: "https://abcdefgh.supabase.co"
  SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJva2hsZmNlbHB0dmZlcmduZWFlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg2MzkyMzIsImV4cCI6MjExNDIxNTIzMn0.bg1LPF_sdWQcNCcw2pPuqqUe4IB5DAkqd8XvFvVZJVE", // chave "anon public" do projeto
  slugPadrao: ""         // ex.: "pizzaria-o-carioca" (vazio = usa o slug do loja.js)
};

/* Assinatura LinkeAqui (R$ 79,90/mês) — pagamento DENTRO do site:
   - MP_PUBLIC_KEY: cole aqui a Public Key da sua aplicação no
     Mercado Pago Developers (guia 03-pagamento-no-site.md).
     A Public Key PODE ficar na página: ela só tokeniza o cartão
     no navegador. Enquanto estiver vazia, a aba Cartão avisa que
     está sendo ligada e o Pix continua funcionando.
   - NUNCA cole aqui o Access Token: ele só vai como secret
     (MP_ACCESS_TOKEN) das Edge Functions no Supabase.
   - LINK_PLANO_MP fica só de reserva (página externa do plano). */
const ASSINATURA = {
  MP_PUBLIC_KEY: "APP_USR-66281de1-a6e8-4280-94a8-2eff9122304b", // <- cole a Public Key aqui (APP_USR-... ou TEST-...)
  LINK_PLANO_MP: "https://mpago.la/1EhsigX", // plano LinkeAqui R$ 79,90/mês
  WHATSAPP_SUPORTE: "5585988503286"
};
