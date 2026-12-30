/* Gestão central LinkeAqui — nenhuma loja fixa aqui.
   Quem entra vê a loja vinculada ao login dele no banco
   (admin vê todas). Este arquivo só dá as cores padrão
   da LinkeAqui e o WhatsApp de demonstração. */
const LOJA = {
  demo: true,
  demoWhatsapp: "5585982281857",
  slug: "",
  nome: "LinkeAqui",
  slogan: "Gestão da sua loja",
  logo: "", fotoCapa: "", instagram: "", instagramUrl: "",
  temaPadrao: "claro",
  cores: {
    fundo: "#17102b", superficie: "#241a42",
    primaria: "#7c3aed", secundaria: "#b7e62e",
    creme: "#f4efff", textoSuave: "#c3b4e6"
  },
  whatsapp: "", whatsappTexto: "", endereco: "",
  horarioTexto: "", diasAbertos: [0,1,2,3,4,5,6],
  horaAbre: 18, horaFecha: 23, aceitarForaDoHorario: false,
  pedidoMinimo: 0, bairrosEntrega: [], taxaEntrega: 0,
  tempoEntregaTexto: "", pagamentos: [],
  pixOnline: false, taxaServicoPix: 1.00,
  creditoModelo: "Feito por projetostv",
  categorias: []
};
