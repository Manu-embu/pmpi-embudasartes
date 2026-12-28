let mamDados=null;
let mamGudaPorCodigo={};
let mamPpaPorCodigo={};
let mamPpaCatalogo={};
const escMam=v=>String(v??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
function statusClass(s){const n=(s||"").toLowerCase();if(n.includes("conclu"))return"st-concluida";if(n.includes("execu"))return"st-execucao";if(n.includes("aprov"))return"st-aprovada";if(n.includes("valida"))return"st-validacao";return"st-elaboracao";}
function renderResumo(){const r=mamDados.resumo;document.querySelector("#mam-nota").innerHTML=`<strong>Importante:</strong> ${escMam(mamDados.nota_metodologica)}`;document.querySelector("#mam-kpis").innerHTML=`<div class="mam-kpi"><strong>${r.acoes}</strong><span>ações estruturadas</span></div><div class="mam-kpi"><strong>${r.eixos}</strong><span>eixos do PMPI</span></div><div class="mam-kpi"><strong>${r.linhas_base_a_validar}</strong><span>linhas de base ainda a validar</span></div><div class="mam-kpi"><strong>${r.revisao_intermediaria}</strong><span>revisão intermediária</span></div><div class="mam-kpi"><strong>${r.horizonte_final}</strong><span>horizonte final</span></div>`;}
function popularFiltros(){const eixo=document.querySelector("#mam-eixo");mamDados.filtros.eixos.forEach(x=>eixo.insertAdjacentHTML("beforeend",`<option value="${escMam(x)}">${escMam(x)}</option>`));const resp=document.querySelector("#mam-responsavel");mamDados.filtros.responsaveis.forEach(x=>resp.insertAdjacentHTML("beforeend",`<option value="${escMam(x)}">${escMam(x)}</option>`));const st=document.querySelector("#mam-status");mamDados.filtros.status.forEach(x=>st.insertAdjacentHTML("beforeend",`<option value="${escMam(x)}">${escMam(x)}</option>`));["mam-busca","mam-eixo","mam-responsavel","mam-status","mam-ppa-tipo"].forEach(id=>document.querySelector("#"+id).addEventListener(id==="mam-busca"?"input":"change",renderLista));document.querySelector("#mam-limpar").addEventListener("click",()=>{["mam-busca","mam-eixo","mam-responsavel","mam-status","mam-ppa-tipo"].forEach(id=>document.querySelector("#"+id).value="");renderLista();});}
function chipsOrigem(a){
  const origens=Array.isArray(a.origens) ? a.origens : [];
  if(!origens.length) return '<span class="mam-chip">Origem a validar</span>';
  return origens.map(c=>`<span class="mam-chip">${escMam(c)}</span>`).join("");
}


function gudaClasse(f){
  return {"Muito alta":"guda-muito-alta","Alta":"guda-alta","Média":"guda-media","Baixa":"guda-baixa"}[f] || "guda-sem";
}

const CFG_MATRIZ=Object.assign({
  arquivo:"dados/planejamento/ppa-pmpi.json",
  paginaPpa:"ppa-alinhamento.html",
  referenciasVisiveis:2,
  sessaoDeTeste:/teste/i
},window.PPA_MATRIZ_CONFIG||{});
let mamPpaEstado="carregando";
let mamGudaEstado="carregando";
const fmtMam=v=>new Intl.NumberFormat("pt-BR",{maximumFractionDigits:2}).format(v);

function trajetoriaPpa(r){
  const t=r.trajetoria;
  if(t) return `Referência: ${fmtMam(t.referencia)} • 2026: ${fmtMam(t["2026"])} • 2029: ${fmtMam(t["2029"])}`;
  return r.meta_2026!=null ? `Meta 2026: ${fmtMam(r.meta_2026)}` : "";
}
function refPpa(r){
  const meta=trajetoriaPpa(r);
  return `<li><strong>${escMam(r.programa_codigo)} • ${escMam(r.programa)}</strong> — ${escMam(r.tipo)} ${escMam(r.codigo)}: ${escMam(r.descricao)}${meta?`<small>${escMam(meta)}</small>`:""}${r.validacao?`<small class="mam-ppa-validar">⚠ Validar com o setor responsável</small>`:""}</li>`;
}
function renderPpa(a){
  const topo=(classe,rotulo)=>`<div class="mam-ppa-top"><span class="mam-ppa-title">Alinhamento com o PPA 2026–2029</span><span class="mam-ppa-badge ${classe}">${rotulo}</span></div>`;
  if(mamPpaEstado==="erro") return `<div class="mam-ppa">${topo("referencial","Indisponível")}<p>Não foi possível carregar os dados do PPA. Recarregue a página.</p></div>`;
  const v=mamPpaPorCodigo[a.codigo];
  if(!v) return `<div class="mam-ppa">${topo("referencial","A validar")}<p>Vínculo ainda não catalogado.</p></div>`;
  const refs=(v.referencias_ppa||[]).map(id=>mamPpaCatalogo[id]).filter(Boolean);
  const n=CFG_MATRIZ.referenciasVisiveis, resto=refs.slice(n);
  return `<div class="mam-ppa">${topo(escMam(v.tipo_vinculo.toLowerCase()),escMam(v.tipo_vinculo))}
    <p>${escMam(v.justificativa)}</p>
    ${refs.length?`<ul class="mam-ppa-refs">${refs.slice(0,n).map(refPpa).join("")}</ul>`:""}
    ${resto.length?`<details class="mam-details"><summary>Ver mais ${resto.length} ${resto.length===1?"referência":"referências"} do PPA</summary><ul class="mam-ppa-refs">${resto.map(refPpa).join("")}</ul></details>`:""}
    ${v.lacuna?`<p class="mam-ppa-lacuna"><strong>Atenção:</strong> ${escMam(v.lacuna)}.</p>`:""}
    <a href="${escMam(CFG_MATRIZ.paginaPpa)}">Ver o alinhamento completo PMPI × PPA</a>
  </div>`;
}
async function carregarPpaMatriz(){
  try{
    const r=await fetch(CFG_MATRIZ.arquivo,{cache:"no-store"});
    if(!r.ok) throw new Error(`HTTP ${r.status}`);
    const d=await r.json();
    mamPpaCatalogo=d.catalogo_ppa||{};
    mamPpaPorCodigo={};
    (d.vinculos||[]).forEach(v=>mamPpaPorCodigo[v.codigo_pmpi]=v);
    mamPpaEstado="ok";
  }catch(e){mamPpaEstado="erro";console.warn("PPA não carregado",e);}
}

function conteudoGuda(a){
  const topo=(classe,rotulo)=>`<div class="mam-guda-top"><span class="mam-guda-title">Priorização GUDA</span><span class="mam-guda-badge ${classe}">${rotulo}</span></div>`;
  if(mamGudaEstado==="carregando") return `${topo("guda-sem","Consultando oficinas")}<div class="mam-guda-note">Buscando a síntese das oficinas da Comissão.</div>`;
  if(mamGudaEstado==="erro") return `${topo("guda-sem","Consulta indisponível")}<div class="mam-guda-note">Não foi possível consultar a base das oficinas agora. Tente novamente mais tarde.</div>`;
  if(mamGudaEstado==="teste") return `${topo("guda-sem","Em preparação")}<div class="mam-guda-note">As notas aparecerão aqui depois das oficinas oficiais da Comissão.</div>`;
  const g=mamGudaPorCodigo[a.codigo];
  if(!g) return `${topo("guda-sem","Ainda sem avaliação consolidada")}<div class="mam-guda-note">A ação permanece disponível para avaliação nas oficinas da Comissão.</div>`;
  return `${topo(gudaClasse(g.faixa),`${escMam(g.faixa)} • em análise`)}
    <div class="mam-guda-grid">
      <div class="mam-guda-mini"><strong>${escMam(g.n_sessoes)}</strong><span>${Number(g.n_sessoes)===1?"oficina":"oficinas"}</span></div>
      <div class="mam-guda-mini"><strong>${escMam(g.media)}</strong><span>média</span></div>
      <div class="mam-guda-mini"><strong>${escMam(g.mediana)}</strong><span>mediana</span></div>
      <div class="mam-guda-mini"><strong>${escMam(g.menor)}–${escMam(g.maior)}</strong><span>variação</span></div>
    </div>
    <div class="mam-guda-note">A pontuação orienta a discussão colegiada e não constitui prioridade oficial até validação formal da Comissão.</div>`;
}
function renderGuda(a){return `<div class="mam-guda" data-guda="${escMam(a.codigo)}">${conteudoGuda(a)}</div>`;}
// Atualiza só os blocos GUDA, para não fechar os detalhes que a pessoa já abriu.
function atualizarGuda(){
  document.querySelectorAll("[data-guda]").forEach(el=>{el.innerHTML=conteudoGuda({codigo:el.dataset.guda});});
}
function carregarGudaConsolidado(){
  return new Promise(resolve=>{
    const url=window.GUDA_CENTRAL_URL||"";
    if(!url || url.includes("COLE_AQUI")){mamGudaEstado="erro";return resolve();}
    const cb=`mamGudaCb_${Date.now()}`;
    const script=document.createElement("script");
    const sep=url.includes("?")?"&":"?";
    const falhar=()=>{limpar();mamGudaEstado="erro";resolve();};
    const timer=setTimeout(falhar,10000);
    function limpar(){clearTimeout(timer);delete window[cb];script.remove();}
    window[cb]=resp=>{
      limpar();
      if(!resp || !resp.ok || !Array.isArray(resp.consolidado)){mamGudaEstado="erro";return resolve();}
      // Uma sessão de teste entra na média do consolidado; enquanto existir, a nota não é publicada.
      // Avaliações de uma sessão já apagada também contam: aí o consolidado cita mais oficinas do que as registradas.
      const sessoes=resp.sessoes||[];
      const citaTeste=[...sessoes,...(resp.justificativas||[])].some(x=>Object.values(x).some(v=>typeof v==="string"&&CFG_MATRIZ.sessaoDeTeste.test(v)));
      const sobraAvaliacao=resp.consolidado.some(x=>Number(x.n_sessoes)>sessoes.length);
      const temTeste=citaTeste||sobraAvaliacao;
      mamGudaPorCodigo={};
      resp.consolidado.forEach(x=>mamGudaPorCodigo[x.codigo]=x);
      mamGudaEstado=temTeste?"teste":"ok";
      resolve();
    };
    script.onerror=falhar;
    script.src=`${url}${sep}acao=painel&callback=${encodeURIComponent(cb)}&_=${Date.now()}`;
    document.body.appendChild(script);
  });
}

function renderCard(a){return `<article class="mam-card"><div class="mam-card-head"><span class="mam-code">${escMam(a.codigo)}</span><div class="mam-title"><div class="mam-eixo">${escMam(a.eixo)}</div><h3>${escMam(a.acao)}</h3></div><span class="mam-status ${statusClass(a.status_acao)}">${escMam(a.status_acao)}</span></div><div class="mam-body"><div class="mam-grid"><div class="mam-box"><h4>Problema público</h4><p>${escMam(a.problema)}</p></div><div class="mam-box"><h4>Evidências e participação</h4><p>${escMam(a.evidencias)}</p><div class="mam-origin">${chipsOrigem(a)}</div></div></div><div class="mam-meta"><div class="mam-mini"><strong>Linha de base</strong><span>${escMam(a.status_linha_base)}</span><small>Ano-base: ${escMam(a.ano_base)}</small></div><div class="mam-mini"><strong>Responsável</strong><span>${escMam(a.responsavel)}</span></div><div class="mam-mini"><strong>Território</strong><span>${escMam(a.territorio)}</span></div><div class="mam-mini"><strong>ODS</strong><span>${escMam(a.ods)}</span></div></div><div class="mam-grid"><div class="mam-box"><h4>Meta intermediária • 2029</h4><p>${escMam(a.meta_2029)}</p></div><div class="mam-box"><h4>Meta final • 2035</h4><p>${escMam(a.meta_2035)}</p></div></div><div class="mam-grid mam-integracao">${renderPpa(a)}${renderGuda(a)}</div><details class="mam-details"><summary>Ver indicadores, linha de base e governança</summary><div class="mam-grid"><div class="mam-box"><h4>Indicadores sugeridos</h4><p>${escMam(a.indicadores)}</p></div><div class="mam-box"><h4>Linha de base</h4><p>${escMam(a.linha_base)}</p></div><div class="mam-box"><h4>Corresponsáveis</h4><p>${escMam(a.corresponsaveis)}</p></div><div class="mam-box"><h4>Fonte de verificação</h4><p>${escMam(a.fonte)}</p></div><div class="mam-box"><h4>Participação e devolutiva</h4><p>${escMam(a.participacao)}</p></div><div class="mam-box"><h4>Articulação orçamentária</h4><p>${escMam(a.articulacao_orcamentaria)}</p></div></div></details></div></article>`;}
function renderLista(){const q=document.querySelector("#mam-busca").value.trim().toLowerCase(),eixo=document.querySelector("#mam-eixo").value,resp=document.querySelector("#mam-responsavel").value,st=document.querySelector("#mam-status").value,ppa=document.querySelector("#mam-ppa-tipo").value;const lista=mamDados.acoes.filter(a=>{const alvo=[a.codigo,a.eixo,a.acao,a.problema,a.evidencias,a.territorio,a.responsavel].join(" ").toLowerCase();return(!q||alvo.includes(q))&&(!eixo||a.eixo===eixo)&&(!resp||a.responsavel===resp)&&(!st||a.status_acao===st)&&(!ppa||mamPpaPorCodigo[a.codigo]?.tipo_vinculo===ppa)});document.querySelector("#mam-contagem").textContent=`${lista.length} de ${mamDados.acoes.length} ações`;document.querySelector("#mam-lista").innerHTML=lista.length?lista.map(renderCard).join(""):`<div class="mam-empty">Nenhuma ação corresponde aos filtros selecionados.</div>`;}
async function iniciarMam(){try{const r=await fetch("./dados/planejamento/matriz-acoes-metas.json",{cache:"no-store"});if(!r.ok)throw new Error(`HTTP ${r.status}`);mamDados=await r.json();await carregarPpaMatriz();renderResumo();popularFiltros();renderLista();carregarGudaConsolidado().then(atualizarGuda);}catch(e){console.error(e);document.querySelector("#mam-lista").innerHTML=`<div class="note"><strong>Erro:</strong> não foi possível carregar a Matriz de Ações e Metas.</div>`;}}
document.addEventListener("DOMContentLoaded",iniciarMam);