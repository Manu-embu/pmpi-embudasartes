let memoriaEventos = [];
let memoriaGaleriaAtual = [];
let memoriaIndiceAtual = 0;

function esc(v) {
  return String(v ?? "")
    .replaceAll("&","&amp;")
    .replaceAll("<","&lt;")
    .replaceAll(">","&gt;")
    .replaceAll('"',"&quot;");
}

function abrirLightbox(imagens, indice, titulo) {
  memoriaGaleriaAtual = imagens;
  memoriaIndiceAtual = indice;
  atualizarLightbox(titulo);
  const lb = document.querySelector("#memoria-lightbox");
  lb.classList.add("aberto");
  lb.setAttribute("aria-hidden","false");
  document.body.classList.add("lightbox-open");
}

function atualizarLightbox(titulo) {
  if (!memoriaGaleriaAtual.length) return;
  const src = memoriaGaleriaAtual[memoriaIndiceAtual];
  document.querySelector("#memoria-lightbox-img").src = src;
  document.querySelector("#memoria-lightbox-img").alt = `${titulo} — registro ${memoriaIndiceAtual + 1}`;
  document.querySelector("#memoria-lightbox-legenda").textContent =
    `${titulo} • ${memoriaIndiceAtual + 1} de ${memoriaGaleriaAtual.length}`;
}

function fecharLightbox() {
  const lb = document.querySelector("#memoria-lightbox");
  lb.classList.remove("aberto");
  lb.setAttribute("aria-hidden","true");
  document.body.classList.remove("lightbox-open");
}

function navegarLightbox(delta) {
  memoriaIndiceAtual = (memoriaIndiceAtual + delta + memoriaGaleriaAtual.length) % memoriaGaleriaAtual.length;
  const eventoId = document.querySelector("#memoria-lightbox").dataset.eventoId;
  const evento = memoriaEventos.find(e => e.id === eventoId);
  atualizarLightbox(evento?.titulo || "Memória do PMPI");
}

function renderizarEvento(evento) {
  const thumbs = evento.imagens.slice(0, 6).map((src, i) => `
    <button class="memoria-thumb" type="button" data-evento="${esc(evento.id)}" data-indice="${i}">
      <img src="${esc(src)}" alt="${esc(evento.titulo)} — registro ${i+1}" loading="lazy">
    </button>
  `).join("");

  return `
    <article class="memoria-evento-card${evento.destaque ? ' memoria-876-destaque' : ''}" id="${esc(evento.id)}">
      <div class="memoria-evento-capa">
        <img src="${esc(evento.capa)}" alt="${esc(evento.titulo)}" loading="lazy">
        <span class="status-badge">${esc(evento.tipo)}</span>
      </div>
      <div class="memoria-evento-conteudo">
        <div class="memoria-evento-meta">
          <span>${esc(evento.periodo || "Data a confirmar")}</span>
          <span>${evento.imagens.length} registro(s) fotográfico(s)</span>
        </div>
        ${evento.destaque ? `<span class="memoria-876-selo">Destaque institucional</span>` : ""}<h2>${esc(evento.titulo)}</h2>
        <p>${esc(evento.descricao)}</p>
        ${evento.local ? `<p class="memoria-876-meta">${esc(evento.local)} • ${esc(evento.horario)}</p>` : ""}
        ${evento.encaminhamentos?.length ? `<details><summary>Encaminhamentos registrados</summary><ul>${evento.encaminhamentos.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></details>` : ""}
        ${(evento.documentos || []).filter(d=>typeof d === "object" && /^memoria-reuniao-2026-\d{2}-\d{2}\.html$/.test(d.url)).map(d=>`<p><a class="btn secondary" href="${esc(d.url)}">${esc(d.titulo)}</a></p>`).join("")}
        <div class="memoria-galeria">${thumbs}</div>
        ${evento.imagens.length > 6 ? `<button class="btn secondary memoria-ver-galeria" type="button" data-evento="${esc(evento.id)}">Ver galeria completa (${evento.imagens.length})</button>` : ""}
      </div>
    </article>
  `;
}

function instalarEventosGaleria() {
  document.querySelectorAll(".memoria-thumb").forEach(btn => {
    btn.addEventListener("click", () => {
      const evento = memoriaEventos.find(e => e.id === btn.dataset.evento);
      if (!evento) return;
      document.querySelector("#memoria-lightbox").dataset.eventoId = evento.id;
      abrirLightbox(evento.imagens, Number(btn.dataset.indice), evento.titulo);
    });
  });

  document.querySelectorAll(".memoria-ver-galeria").forEach(btn => {
    btn.addEventListener("click", () => {
      const evento = memoriaEventos.find(e => e.id === btn.dataset.evento);
      if (!evento) return;
      document.querySelector("#memoria-lightbox").dataset.eventoId = evento.id;
      abrirLightbox(evento.imagens, 0, evento.titulo);
    });
  });
}

async function iniciarMemoria() {
  try {
    const r = await fetch("./dados/memoria/eventos.json", {cache:"no-store"});
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const data = await r.json();
    memoriaEventos = data.eventos || [];
    let aviso = "";
    try {
      const extra = await fetch("./dados/memoria/reunioes-2026.json", {cache:"no-store"});
      if (!extra.ok) throw new Error(`HTTP ${extra.status}`);
      const novos = (await extra.json()).eventos || [];
      const ids = new Set(memoriaEventos.map(e=>e.id));
      memoriaEventos.push(...novos.filter(e=>!ids.has(e.id)));
    } catch (err) { console.warn(err); aviso = "Os novos registros não puderam ser carregados. Os registros anteriores continuam disponíveis."; }
    memoriaEventos = memoriaEventos.map(e=>({...e, destaque:e.destaque === true || e.id === "seminario-primeira-infancia", imagens:Array.isArray(e.imagens)?e.imagens:[]}));
    memoriaEventos.sort((a,b)=>Number(b.destaque)-Number(a.destaque) || (b.data||"").localeCompare(a.data||""));
    const area = document.querySelector("#memoria-eventos");
    const controls = document.createElement("div");
    controls.className = "memoria-876-controls";
    controls.innerHTML = `<label>Buscar registro<input id="memoria-busca-876" type="search" placeholder="Evento, assunto ou local"></label><label>Tipo de atividade<select id="memoria-tipo-876"><option value="">Todos os tipos</option>${[...new Set(memoriaEventos.map(e=>e.tipo))].map(t=>`<option>${esc(t)}</option>`).join("")}</select></label><label>Período<select id="memoria-periodo-876"><option value="">Todos os períodos</option><option value="2026-10">Outubro de 2026</option><option value="2026-11">Novembro de 2026</option><option value="sem-data">Data a confirmar</option></select></label><button class="btn secondary" type="button" id="memoria-limpar-876">Limpar filtros</button><p id="memoria-contagem-876" aria-live="polite"></p>`;
    area.before(controls);
    const style=document.createElement("style"); style.textContent=`.memoria-876-controls{display:flex;flex-wrap:wrap;gap:12px;align-items:end;margin:20px 0}.memoria-876-controls label{flex:1 1 180px;font-weight:700;font-size:14px}.memoria-876-controls input,.memoria-876-controls select{display:block;width:100%;padding:11px;border:1px solid #cbd8df;border-radius:9px;background:white;color:#173e50}.memoria-876-controls p{width:100%;margin:0}.memoria-876-destaque{border:2px solid #d8a72f!important;background:#fffdf6!important}.memoria-876-selo{display:inline-block;background:#fff0c9;color:#805300;padding:6px 12px;border-radius:20px;font-size:12px;font-weight:800;text-transform:uppercase}.memoria-876-meta{font-size:14px;color:#456477}.memoria-evento-card details{margin:12px 0}.memoria-evento-card summary{cursor:pointer;font-weight:700}.memoria-evento-card li{margin-bottom:5px}.memoria-876-timeline{padding:18px;border:1px solid #d4dfe5;border-radius:14px;background:#fff;margin:18px 0}.memoria-876-timeline a{display:block;margin:9px 0}.memoria-evento-conteudo{min-width:0}`; document.head.append(style);
    const timeline=document.createElement("div"); timeline.className="memoria-876-timeline"; controls.before(timeline);
    const norm=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
    function render(){
      const q=norm(document.querySelector("#memoria-busca-876").value), tipo=document.querySelector("#memoria-tipo-876").value, periodo=document.querySelector("#memoria-periodo-876").value;
      const recorte=memoriaEventos.filter(e=>(!tipo||e.tipo===tipo)&&(!periodo||(periodo==="sem-data"?!e.data:(e.data||"").startsWith(periodo)))&&norm([e.titulo,e.descricao,e.local,e.periodo,...(e.encaminhamentos||[])].join(" ")).includes(q));
      const fotos=recorte.reduce((s,e)=>s+e.imagens.length,0), docs=recorte.reduce((s,e)=>s+(e.documentos||[]).filter(d=>typeof d==="object"&&/^memoria-reuniao-2026-\d{2}-\d{2}\.html$/.test(d.url)).length,0);
      document.querySelector("#memoria-resumo").innerHTML=[[recorte.length,"conjuntos no recorte"],[fotos,"registros fotográficos"],[recorte.filter(e=>e.data).length,"eventos datados"],[docs,"sínteses vinculadas"]].map(([n,t])=>`<div class="compact-kpi"><strong>${n}</strong><span>${t}</span></div>`).join("");
      timeline.innerHTML=`<h3>Linha do tempo</h3><p>Eventos com data confirmada, em ordem cronológica.</p>${recorte.filter(e=>e.data).sort((a,b)=>a.data.localeCompare(b.data)).map(e=>`<a href="#${esc(e.id)}">${esc(e.periodo)} — ${esc(e.titulo)}</a>`).join("")||"<p>Nenhum evento datado neste recorte.</p>"}`;
      document.querySelector("#memoria-contagem-876").textContent=`${recorte.length} registros encontrados. ${aviso}`;
      area.innerHTML=recorte.map(renderizarEvento).join("")||'<div class="note">Nenhum registro encontrado.</div>';
      instalarEventosGaleria();
    }
    controls.addEventListener("input",render); controls.addEventListener("change",render);
    document.querySelector("#memoria-limpar-876").addEventListener("click",()=>{controls.querySelectorAll("input,select").forEach(e=>e.value="");render();});
    render();
    if(location.hash){const target=document.getElementById(location.hash.slice(1));if(target)target.scrollIntoView();}

  } catch (e) {
    console.error(e);
    document.querySelector("#memoria-eventos").innerHTML =
      `<div class="note"><strong>Erro:</strong> não foi possível carregar os registros da memória institucional.</div>`;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  document.querySelector(".memoria-lightbox-fechar").addEventListener("click", fecharLightbox);
  document.querySelector(".memoria-lightbox-anterior").addEventListener("click", ()=>navegarLightbox(-1));
  document.querySelector(".memoria-lightbox-proxima").addEventListener("click", ()=>navegarLightbox(1));
  document.querySelector("#memoria-lightbox").addEventListener("click", e => {
    if (e.target.id === "memoria-lightbox") fecharLightbox();
  });
  document.addEventListener("keydown", e => {
    if (!document.querySelector("#memoria-lightbox").classList.contains("aberto")) return;
    if (e.key === "Escape") fecharLightbox();
    if (e.key === "ArrowLeft") navegarLightbox(-1);
    if (e.key === "ArrowRight") navegarLightbox(1);
  });
  iniciarMemoria();
});
