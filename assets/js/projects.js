/* Results.AG — dados do portfólio (fonte única).
   Para adicionar um projeto: copie um bloco, ajuste os campos, rode `npm run capturar -- <slug>`
   (gera as capturas reais em assets/projetos/) e depois `npm run build`.

   Campos
   - slug ........ identificador (nome dos arquivos de captura)
   - name ........ nome do projeto
   - url ......... endereço oficial (abre no botão "Ao vivo")
   - previewUrl .. endereço final usado no iframe (opcional; evita redirecionamento)
   - category .... categoria curta exibida abaixo do nome
   - desc ........ descrição curta, só com o que está no próprio site
   - order ....... ordem de apresentação (menor primeiro)
   - published ... false esconde o projeto do site sem apagar os dados
   - status ...... { state: 'online', checkedAt } só quando o endereço foi validado.
                   Sem isso o botão vira "Visitar site" e o indicador verde não aparece.
   - preview ..... { embed: true|false } false quando o site bloqueia iframe
                   (X-Frame-Options / frame-ancestors). Nesse caso fica a captura real.
   - fallback .... capturas reais (assets/projetos/<slug>-desk-*.webp e -mob-*.webp) + texto alternativo */
(function (root, factory) {
  var data = factory();
  if (typeof module === 'object' && module.exports) module.exports = data;
  else root.RS_PROJECTS = data;
})(typeof self !== 'undefined' ? self : this, function () {
  var CHECKED = '2026-12-24';
  function shots(slug, alt) {
    return {
      desk: ['assets/projetos/' + slug + '-desk-1280.webp', 'assets/projetos/' + slug + '-desk-1920.webp'],
      mob: ['assets/projetos/' + slug + '-mob-390.webp', 'assets/projetos/' + slug + '-mob-780.webp'],
      alt: alt
    };
  }
  return [
    {
      slug: 'ticketx', name: 'TicketX', order: 1, published: true,
      url: 'https://ticketxco.com.br/', previewUrl: 'https://www.ticketxco.com.br/',
      category: 'Eventos e venda de ingressos',
      desc: 'Agenda de festas com filtro por categoria, link direto para a compra de cada evento e entrada para o Grupo VIP com descontos exclusivos.',
      status: { state: 'online', checkedAt: CHECKED },
      preview: { embed: false, reason: 'X-Frame-Options: SAMEORIGIN' },
      fallback: shots('ticketx', 'Página inicial do site da TicketX, com a agenda de festas')
    },
    {
      slug: 'xandbap', name: 'XandBap', order: 2, published: true,
      url: 'https://xandbap.com.br/', previewUrl: 'https://www.xandbap.com.br/',
      category: 'Artista · DJ de arrochadeira e funk',
      desc: 'Site artístico com a identidade do DJ: vídeos de show, lançamentos em destaque e botão direto para contratação.',
      status: { state: 'online', checkedAt: CHECKED },
      preview: { embed: true },
      fallback: shots('xandbap', 'Página inicial do site do DJ XandBap')
    },
    {
      slug: 'teloesecia', name: 'Telões & Cia', order: 3, published: true,
      url: 'https://teloesecia.vercel.app/',
      category: 'Produção de eventos',
      desc: 'Site do grupo de produção de eventos, com painéis de LED, cenografia, estrutura, iluminação e ambientação.',
      status: { state: 'online', checkedAt: CHECKED },
      preview: { embed: true },
      fallback: shots('teloesecia', 'Página inicial do site do Grupo Telões & Cia')
    },
    {
      slug: 'veluna', name: 'Veluna DJ', order: 4, published: true,
      url: 'https://velunadj.com.br/', previewUrl: 'https://www.velunadj.com.br/',
      category: 'Artista · DJ em Recife, PE',
      desc: 'Site do DJ com sobre, trajetória, presskit e contratação de shows.',
      status: { state: 'online', checkedAt: CHECKED },
      preview: { embed: true },
      fallback: shots('veluna', 'Página inicial do site do DJ Veluna')
    },
    {
      slug: 'vmais', name: 'Grupo V+', order: 5, published: true,
      url: 'https://vmais-experience.vercel.app/',
      category: 'Eventos, ingressos e esportes',
      desc: 'Site do grupo que reúne V+ Produções, V+ Tickets e V+ Sports: eventos sociais e esportivos, venda de ingressos e campeonatos.',
      status: { state: 'online', checkedAt: CHECKED },
      preview: { embed: true },
      fallback: shots('vmais', 'Página inicial do site do Grupo V+')
    },
    {
      slug: 'lukka', name: 'LUKKA DJ', order: 6, published: true,
      url: 'https://lukkadj.vercel.app/',
      category: 'Artista · DJ de funk e eletrofunk',
      desc: 'Site oficial do DJ, baseado em Recife, com fotos, presskit e contratação pelo WhatsApp.',
      status: { state: 'online', checkedAt: CHECKED },
      preview: { embed: true },
      fallback: shots('lukka', 'Página inicial do site do DJ LUKKA')
    },
    {
      slug: 'venoblo', name: 'Venoblo', order: 7, published: true,
      url: 'https://venoblo.com.br/', previewUrl: 'https://www.venoblo.com.br/',
      category: 'Artista · DJ',
      desc: 'Site do DJ com sets, apresentações ao vivo e contato para contratação.',
      status: { state: 'online', checkedAt: CHECKED },
      preview: { embed: true },
      fallback: shots('venoblo', 'Página inicial do site do DJ Venoblo')
    }
  ];
});
