/* Fonte única da campanha. Alterar valores, prazo e regra somente aqui.
 * Valores são faixas de aluguel, nunca preços de uma peça do catálogo. */
window.KL_CAMPANHA = {
  ativo: true,
  nome: 'Natal Koisa Linda',
  validoAte: '2026-12-24',
  regra: 'Para contratos fechados até 24/12, para eventos em qualquer data.',
  lojas: 'Barra da Tijuca e São Francisco (Niterói)',
  festaSaoFrancisco: 'A condição de Natal vale também em São Francisco (Niterói), com o valor confirmado na loja.',
  ofertas: {
    noiva: {
      titulo: 'Seu vestido de noiva, com condição de Natal.',
      rotulo: 'Noiva', categoria: 'vestidos-noiva',
      faixas: [{ rotulo: 'Aluguel', de: [990, 4900], por: [840, 4160] }],
      nota: 'Aluguel na Barra da Tijuca e em São Francisco (Niterói).',
      href: '/agendar/?ocasiao=noiva', cta: 'Agendar prova'
    },
    festa: {
      titulo: 'Vestido de festa e madrinha, com condição de Natal.',
      rotulo: 'Festa e madrinha', categoria: 'vestidos-madrinha',
      faixas: [
        { rotulo: 'Coleção, aluguel na Barra', de: [590, 790], por: [500, 670] },
        { rotulo: 'Importados, aluguel na Barra', de: [990, 1190], por: [840, 1010] }
      ],
      nota: 'Visita livre, sem agendamento. Valores publicados para a Barra da Tijuca.',
      href: '/catalogo/?cat=vestidos-madrinha', cta: 'Ver vestidos de festa'
    }
  }
};
