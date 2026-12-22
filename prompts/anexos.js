(() => {
'use strict';

/* Anexos do cartão no Trello, para as páginas Prompts e Bloco de notas.
   Lista, anexa arquivo (até 10 MB, limite do plano gratuito) ou link e apaga.
   Na tela de criação, guarda os arquivos escolhidos e envia depois que o cartão é salvo.
   A página informa a conexão (chave e token) e o que redesenhar em Anexos.init(). */

const API = 'https://api.trello.com/1';
const MAX = 10 * 1024 * 1024;
const FIELDS = 'id,name,url,bytes,date,isUpload,mimeType';
const NEW = '__novo__';

let cfg = null;
const cache = new Map();          // id do cartão -> {list, err, loading}
const ui = {del: null, link: null, url: '', name: '', busy: 0};
let pending = [];                 // arquivos escolhidos antes de salvar
let picker = null, pickFor = null;

function esc(s){
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
}
function safeUrl(u){ return /^https?:\/\//i.test(String(u || '')) ? String(u) : ''; }
function size(n){
  if (!n) return '';
  return n >= 1048576 ? `${(n / 1048576).toFixed(1).replace('.', ',')} MB` : `${Math.max(1, Math.round(n / 1024))} KB`;
}
function when(iso){
  const d = new Date(iso);
  return isNaN(d) ? '' : d.toLocaleDateString('pt-BR', {day: '2-digit', month: '2-digit', year: '2-digit'});
}
function changed(){ if (cfg && cfg.changed) cfg.changed(); }
function toast(msg, err){ if (cfg && cfg.toast) cfg.toast(msg, err); }

async function call(method, path, body, qs){
  const c = cfg.conn();
  const opts = {method, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer',
    headers: {Authorization: `OAuth oauth_consumer_key="${c.key}", oauth_token="${c.token}"`}};
  if (body) opts.body = body;
  let r;
  try { r = await fetch(`${API}${path}${qs ? `?${new URLSearchParams(qs)}` : ''}`, opts); }
  catch(e){ throw new Error('sem conexão com api.trello.com'); }
  if (!r.ok) throw new Error(r.status === 401 ? 'token recusado pelo Trello' : r.status === 413 ? 'arquivo acima do limite do Trello' : r.status === 429 ? 'limite de requisições do Trello' : `erro ${r.status} do Trello`);
  try { return await r.json(); } catch(e){ return null; }
}

async function load(id, force){
  const c = cache.get(id);
  if (c && (c.loading || (!force && c.list))) return;
  cache.set(id, {list: c ? c.list : null, err: null, loading: true});
  try {
    const list = await call('GET', `/cards/${id}/attachments`, null, {fields: FIELDS});
    cache.set(id, {list: list || [], err: null, loading: false});
  } catch(e){
    cache.set(id, {list: c ? c.list : null, err: e.message, loading: false});
  }
  changed();
}

function tooBig(file){
  if (file.size <= MAX) return false;
  toast(`${file.name} tem ${size(file.size)}: o Trello aceita até 10 MB por arquivo. Suba no Drive (00 Entrada) e use Anexar link.`, true);
  return true;
}
async function upload(id, file){
  const fd = new FormData();
  fd.append('file', file, file.name);
  fd.append('name', file.name);
  await call('POST', `/cards/${id}/attachments`, fd);
}
async function uploadMany(id, files){
  const ok = [], fail = [];
  ui.busy++; changed();
  for (const f of files){
    if (tooBig(f)){ fail.push(f.name); continue; }
    try { await upload(id, f); ok.push(f.name); }
    catch(e){ fail.push(f.name); toast(`Não anexei ${f.name}: ${e.message}.`, true); }
  }
  ui.busy--;
  await load(id, true);
  if (cfg.uploaded) cfg.uploaded(id);
  return {ok, fail};
}

/* ---------- HTML ---------- */
function rowHtml(id, a){
  const url = safeUrl(a.url);
  const meta = [a.isUpload ? size(a.bytes) : 'link', when(a.date)].filter(Boolean).join(' · ');
  const ask = ui.del === a.id
    ? `<div class="att-ask">Apagar "${esc(a.name)}" do cartão?<button type="button" class="btn" data-att="del-yes" data-card="${esc(id)}" data-id="${esc(a.id)}">Apagar</button><button type="button" class="btn ghost" data-att="del-no">Cancelar</button></div>`
    : '';
  return `<div class="att"><span class="att-ico" aria-hidden="true">${a.isUpload ? '📄' : '🔗'}</span>
    <span class="att-main">${url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(a.name)}</a>` : esc(a.name)}<span class="fine num">${esc(meta)}</span></span>
    <button type="button" class="btn ghost att-x" data-att="del" data-id="${esc(a.id)}" title="Apagar anexo" aria-label="Apagar ${esc(a.name)}">✕</button></div>${ask}`;
}
function linkForm(id){
  if (ui.link !== id) return '';
  return `<div class="att-link">
    <input class="inp" id="attUrl" placeholder="https://… (ex.: link do Drive)" autocomplete="off" value="${esc(ui.url)}">
    <input class="inp" id="attName" placeholder="Nome (opcional)" autocomplete="off" value="${esc(ui.name)}">
    <button type="button" class="btn primary" data-att="link-add" data-card="${esc(id)}">Anexar</button>
    <button type="button" class="btn ghost" data-att="link-close">Cancelar</button></div>`;
}
/* bloco de anexos de um cartão salvo */
function html(id, opts = {}){
  if (!id) return '';
  const c = cache.get(id);
  if (!c) load(id);
  const list = (c && c.list) || [];
  const body = !c || (c.loading && !c.list) ? '<p class="fine">Carregando anexos…</p>'
    : c.err && !c.list ? `<p class="fine">Não consegui ler os anexos: ${esc(c.err)}.</p>`
    : list.length ? `<div class="att-list">${list.map(a => rowHtml(id, a)).join('')}</div>`
    : `<p class="fine">${esc(opts.empty || 'Nenhum anexo.')}</p>`;
  return `<section class="block att-box">
    <div class="block-h"><h3>Anexos${list.length ? ` <span class="count num">${list.length}</span>` : ''}</h3>${ui.busy ? '<span class="fine">Enviando…</span>' : ''}</div>
    ${body}
    <div class="row att-btns">
      <button type="button" class="btn" data-att="pick" data-card="${esc(id)}"${ui.busy ? ' disabled' : ''}>Anexar arquivo</button>
      <button type="button" class="btn" data-att="link-open" data-card="${esc(id)}">Anexar link</button>
      <span class="fine">${esc(opts.hint || 'Até 10 MB por arquivo; maior que isso, anexe o link do Drive.')}</span>
    </div>
    ${linkForm(id)}
  </section>`;
}
/* bloco da tela de criação: arquivos guardados até salvar */
function pendingHtml(opts = {}){
  const rows = pending.map((f, i) => `<div class="att"><span class="att-ico" aria-hidden="true">📄</span>
    <span class="att-main">${esc(f.name)}<span class="fine num">${esc(size(f.size))}</span></span>
    <button type="button" class="btn ghost att-x" data-att="pend-del" data-i="${i}" title="Tirar da lista" aria-label="Tirar ${esc(f.name)}">✕</button></div>`).join('');
  return `<section class="att-box att-pend">
    <div class="row att-btns">
      <button type="button" class="btn" data-att="pick" data-card="${NEW}">Anexar arquivo</button>
      <span class="fine">${esc(opts.hint || 'Os arquivos vão para o cartão quando você salvar. Até 10 MB cada.')}</span>
    </div>
    ${rows ? `<div class="att-list">${rows}</div>` : ''}
  </section>`;
}

/* envia os arquivos guardados para o cartão recém-criado */
async function sendPending(id){
  if (!pending.length) return {ok: [], fail: []};
  const files = pending;
  pending = [];
  return uploadMany(id, files);
}
function names(id){ const c = cache.get(id); return c && c.list ? c.list.map(a => a.name) : null; }
function forget(id){ cache.delete(id); }

/* ---------- eventos ---------- */
function ensurePicker(){
  if (picker) return picker;
  picker = document.createElement('input');
  picker.type = 'file';
  picker.multiple = true;
  picker.hidden = true;
  picker.addEventListener('change', async () => {
    const files = [...picker.files];
    const id = pickFor;
    picker.value = '';
    if (!files.length || !id) return;
    if (id === NEW){
      files.forEach(f => { if (!tooBig(f)) pending.push(f); });
      changed();
      return;
    }
    const r = await uploadMany(id, files);
    if (r.ok.length) toast(r.ok.length === 1 ? `${r.ok[0]} anexado.` : `${r.ok.length} arquivos anexados.`);
  });
  document.body.appendChild(picker);
  return picker;
}
async function linkAdd(id){
  const url = ui.url.trim();
  if (!/^https?:\/\/\S+$/i.test(url)){ toast('Cole um link que comece com https://', true); return; }
  ui.busy++; changed();
  try {
    const p = {url};
    if (ui.name.trim()) p.name = ui.name.trim();
    await call('POST', `/cards/${id}/attachments`, new URLSearchParams(p));
    ui.link = null; ui.url = ''; ui.name = '';
    toast('Link anexado.');
  } catch(e){ toast(`Não anexei o link: ${e.message}.`, true); }
  ui.busy--;
  await load(id, true);
  if (cfg.uploaded) cfg.uploaded(id);
}
async function del(id, aid){
  ui.del = null;
  ui.busy++; changed();
  try { await call('DELETE', `/cards/${id}/attachments/${aid}`); toast('Anexo apagado.'); }
  catch(e){ toast(`Não apaguei: ${e.message}.`, true); }
  ui.busy--;
  await load(id, true);
  if (cfg.uploaded) cfg.uploaded(id);
}
function cardOf(el){
  if (el.dataset.card) return el.dataset.card;
  const box = el.closest('[data-att-card]');
  return box ? box.dataset.attCard : (cfg.current ? cfg.current() : null);
}
document.addEventListener('click', e => {
  const el = e.target.closest('[data-att]');
  if (!el || !cfg) return;
  const a = el.dataset.att;
  if (a === 'pick'){ pickFor = cardOf(el); ensurePicker().click(); return; }
  if (a === 'pend-del'){ pending.splice(Number(el.dataset.i), 1); changed(); return; }
  if (a === 'link-open'){ ui.link = cardOf(el); changed(); setTimeout(() => { const u = document.getElementById('attUrl'); if (u) u.focus(); }, 0); return; }
  if (a === 'link-close'){ ui.link = null; ui.url = ''; ui.name = ''; changed(); return; }
  if (a === 'link-add'){ linkAdd(cardOf(el)); return; }
  if (a === 'del'){ ui.del = el.dataset.id; changed(); return; }
  if (a === 'del-no'){ ui.del = null; changed(); return; }
  if (a === 'del-yes'){ del(cardOf(el), el.dataset.id); }
});
document.addEventListener('input', e => {
  if (e.target.id === 'attUrl') ui.url = e.target.value;
  else if (e.target.id === 'attName') ui.name = e.target.value;
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && (e.target.id === 'attUrl' || e.target.id === 'attName')){
    e.preventDefault();
    if (ui.link) linkAdd(ui.link);
  }
});

window.Anexos = {
  init(o){ cfg = o; },
  html, pendingHtml, sendPending, load, names, forget,
  hasPending: () => pending.length > 0,
  clearPending(){ pending = []; },
  typing: () => !!ui.link
};
})();
