/** Edite aqui os dados do encontro — o restante da página lê deste objeto. */
window.EVENT = {
  title: "Jantar & Fofoca",
  subtitle: "Encontro Anual de Senhorinhas",
  tagline: "Bem-vindas ao Nosso Encontro",
  inviteLine: "Com carinho, convidamos você para o nosso",
  yearLabel: "Jantar Anual",
  whistledownGreeting: "Querido e gentil leitor…",
  whistledownBody:
    "Corre pela sociedade o rumor mais delicioso da temporada: as senhorinhas se reunirão para um jantar de risoto — e, naturalmente, de fofocas impecavelmente selecionadas. Esta cronista, sempre bem informada, tem a honra de revelar que o encontro anual está marcado. Compareçam. Observem. E, acima de tudo… digeram com elegância.",
  whistledownSign: "Com afeto e curiosidade,",
  whistledownName: "Lady Whistledown",
  /**
   * Cole aqui a URL do Apps Script (Implantar → App da Web).
   * Guia: google-apps-script/README.md
   */
  googleScriptUrl:
    "https://script.google.com/macros/s/AKfycbySZIPchAww5Efg1iLNLJO4A4gxoVGp2Ee4PCjy5Xj1hVmazp06mvg41IlDlm6HDY9G/exec",
  ladies: [
    { slug: "andressa", name: "Andressa", title: "Lady Andressa" },
    { slug: "maria-alice", name: "Maria Alice", title: "Lady Maria Alice" },
    { slug: "ana-paula", name: "Ana Paula", title: "Lady Ana Paula" },
    { slug: "karla", name: "Karla", title: "Lady Karla" },
  ],
  // 08/12/2026 — terça-feira (Terça do Risoto)
  dateISO: "2026-12-08T19:30:00-03:00",
  timeDisplay: "19:30",
  weekday: "TERÇA",
  day: "08",
  month: "DEZEMBRO",
  year: "2026",
  venueName: "Très Riche Restaurante & Gelateria",
  venueAddress: "Av. Pres. Juscelino K. de Oliveira, 1187 — Zona\u00A002",
  venueCity: "Maringá - PR, 87010-440",
  mapsQuery:
    "Très Riche Restaurante, Av. Pres. Juscelino K. de Oliveira, 1187, Maringá, PR",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent(
      "Très Riche Restaurante Av. Pres. Juscelino K. de Oliveira 1187 Maringá PR"
    ),
  dressCode: "Chic casual — prontas para um jantar especial",
  whatToBring: "Seu melhor sorriso e uma fofoca boa",
  menuTitle: "Cardápio — Terça do Risoto",
  menuPromo: "Compre 1, leve 2 · Jantar das 18h às 23h",
  menuNote: "Escolha o seu risoto favorito na hora do jantar.",
  menu: [
    "Risoto de gorgonzola com presunto de parma e pera caramelizada",
    "Risoto de lascas de salmão com queijo brie e damasco",
    "Risoto de cubos de filé mignon com queijo gorgonzola e nozes",
    "Risoto de funghi com ragu de ossobuco e vinho tinto",
    "Risoto de abacaxi com camembert e tomilho fresco",
    "Risoto de mini camarões com espumante e queijo brie",
  ],
  schedule: [
    { time: "19:15", label: "Chegada & abraços" },
    { time: "19:30", label: "Início do jantar" },
    { time: "20:00", label: "Risoto & fofocas" },
    { time: "21:30", label: "Sobremesa & fotos" },
    { time: "22:30", label: "Encerramento com carinho" },
  ],
  rsvpWhatsApp: "", // ex: "5544999999999"
  calendarTitle: "Jantar & Fofoca — Encontro de Senhorinhas no Très Riche",
};
