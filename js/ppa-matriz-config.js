/* Configuração dos blocos do PPA e da GUDA na Matriz de Ações e Metas.
   Carregado antes de js/matriz-acoes-metas.js. */
window.PPA_MATRIZ_CONFIG = {
  // Base com os vínculos entre as ações do PMPI e o PPA 2026–2029.
  arquivo: "dados/planejamento/ppa-pmpi.json",
  // Página com o alinhamento completo.
  paginaPpa: "ppa-alinhamento.html",
  // Quantas referências do PPA aparecem no card antes de "Ver mais".
  referenciasVisiveis: 2,
  // Enquanto a base da GUDA tiver uma sessão com este texto, as notas não são exibidas.
  sessaoDeTeste: /teste/i
};
