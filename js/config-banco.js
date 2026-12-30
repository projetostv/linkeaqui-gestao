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

/* Assinatura LinkeAqui (R$ 79,90/mês): cole aqui o LINK DO PLANO
   criado no Mercado Pago (guia no pacote linkeaqui-fluxo-real).
   Enquanto estiver vazio, o botão Assinar abre o WhatsApp do
   suporte pra enviar o link seguro — nunca inventa cobrança. */
const ASSINATURA = {
  LINK_PLANO_MP: "",     // ex.: "https://www.mercadopago.com.br/subscriptions/checkout?preapproval_plan_id=..."
  WHATSAPP_SUPORTE: "5585988503286"
};
