/* Sprint 8.8.1.3 — identidade visual progressiva; não altera dados nem permissões */
(() => {
'use strict';
const script=document.currentScript;
function init(){
 if(document.querySelector('.pmpi-institucional')) return;

 if(!script) return;
 const root=new URL('../',script.src);
 const url=p=>new URL(p,root).href;
 document.querySelectorAll('link[rel~=' + '"icon"' + '],link[rel="apple-touch-icon"]').forEach(el=>el.remove());
 const favicon=document.createElement('link');favicon.rel='icon';favicon.type='image/x-icon';favicon.href=url('assets/institucional/favicon-observatorio.ico');document.head.append(favicon);
 const touch=document.createElement('link');touch.rel='apple-touch-icon';touch.href=url('assets/institucional/icone-observatorio.png');document.head.append(touch);
 const current=location.pathname.replace(/\/$/,'/index').replace(/\.html$/,'');
 const groups=[['Diagnóstico',[['Diagnóstico geral','diagnostico.html'],['Proteção de direitos','diagnostico-protecao.html'],['Diagnóstico territorial integrado','diagnostico-territorial-integrado.html'],['Inteligência territorial','centro-inteligencia.html']]],['Territórios',[['Atlas territorial','mapa.html'],['Bairros','bairros.html'],['Territórios CRAS','territorios.html'],['Rede da primeira infância','rede-primeira-infancia.html'],['Rede de educação infantil','rede-educacao-infantil.html'],['Catálogo de dados','catalogo-dados.html'],['Banco territorial','banco-territorial.html']]],['Planejamento',[['Matriz de ações e metas','matriz-acoes-metas.html'],['Alinhamento PMPI × PPA','ppa-alinhamento.html'],['Metas do PPA','ppa-metas-aproveitaveis.html'],['ODS e metas','ods-metas.html'],['Planejamento e orçamento','planejamento-orcamento.html']]],['Participação',[['Escutas e participação','participacao.html'],['Consulta pública','consulta-publica.html'],['Infâncias em Movimento','infancias-em-movimento.html']]],['Governança',[['Memória e governança','memoria-governanca.html'],['Matriz de conformidade','conformidade-pmpi.html'],['Status da plataforma','status-plataforma.html']]]];
 function link(label,path){const a=document.createElement('a');a.textContent=label;a.href=url(path);if(new URL(a.href).pathname.replace(/\.html$/,'')===current)a.setAttribute('aria-current','page');return a;}
 const shell=document.createElement('div');shell.className='pmpi-institucional';
 const wrap=document.createElement('div');wrap.className='pmpi-wrap';shell.append(wrap);
 const brand=link('','index.html');brand.className='pmpi-brand';brand.innerHTML='<img alt="Símbolo do Observatório da Primeira Infância" width="68" height="68"><span><small class="pmpi-org">PREFEITURA DE EMBU DAS ARTES</small><strong>Observatório da Primeira Infância</strong><small>Plataforma Municipal de Inteligência Territorial • PMPI 2026–2035</small></span>';brand.querySelector('img').src=url('assets/institucional/marca-observatorio.webp');wrap.append(brand);
 const nav=document.createElement('nav');nav.className='pmpi-nav';nav.setAttribute('aria-label','Navegação institucional');nav.append(link('Início','index.html'),link('Painel','painel-executivo.html'));
 groups.forEach(([label,links])=>{const d=document.createElement('details'),s=document.createElement('summary'),panel=document.createElement('div');s.textContent=label;panel.className='pmpi-dropdown';links.forEach(([l,p])=>panel.append(link(l,p)));d.append(s,panel);nav.append(d);d.addEventListener('toggle',()=>{if(d.open)nav.querySelectorAll('details[open]').forEach(o=>{if(o!==d)o.open=false;});});});wrap.append(nav);
 nav.querySelectorAll("details").forEach(d=>{if(d.querySelector("[aria-current=page]"))d.querySelector("summary").classList.add("pmpi-active-group");});
 const old=document.querySelector('header .topbar,body > .topbar');const header=document.querySelector('body > header');
 if(old){old.before(shell);old.hidden=true;old.style.setProperty('display','none','important');}else if(header){header.prepend(shell);}else{document.body.prepend(shell);}
 document.addEventListener('click',e=>{if(!nav.contains(e.target))nav.querySelectorAll('details[open]').forEach(d=>d.open=false);});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){nav.querySelectorAll('details[open]').forEach(d=>{if(d.contains(document.activeElement))d.querySelector('summary').focus();d.open=false;});}});
 const foot=document.createElement('div');foot.className='pmpi-rodape-institucional';foot.setAttribute('role','region');foot.setAttribute('aria-label','Informações institucionais');foot.innerHTML='<div class="pmpi-wrap"><div class="pmpi-footgrid"><div><strong>Observatório da Primeira Infância</strong><p>PMPI 2026–2035 • Construção intersetorial, participação social e monitoramento.</p><p>Dados e propostas em validação, conforme indicação em cada módulo.</p></div><div><strong>Secretaria Municipal de Educação</strong><address>Av. Rotary, 3483 – Parque Industrial Ramos de Freitas<br>Embu das Artes – SP • CEP 06810-240</address><a href="tel:+551159903901">Tel.: (11) 5990-3901 – Opção 3</a></div></div><p class="pmpi-footnote">Prefeitura de Embu das Artes • <a href="https://primeirainfancia.educacaoembudasartes.com/">primeirainfancia.educacaoembudasartes.com</a></p></div>';
 const crest=document.createElement('img');crest.className='pmpi-brasao-rodape';crest.alt='Brasão da Prefeitura de Embu das Artes';crest.width=64;crest.height=72;crest.src=url('assets/institucional/brasao-embu-das-artes.png');foot.querySelector('.pmpi-footgrid > div').prepend(crest);
 const existing=document.querySelector('body > footer');if(existing)existing.append(foot);else{const f=document.createElement('footer');f.append(foot);document.body.append(f);}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
