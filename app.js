import { Chess } from './lib/chess.js';
import { Chessground } from './lib/chessground.min.js';
import { VERSION, CLASSES, BAD, classify, accuracy, explain, san, sanLine, terminalLine, winProb } from './analysis.js';
import { Pool } from './engine.js';
import { ouvertures, sortie } from './trainer.js';
import { get, put, allSummaries, archives, month, uuid } from './store.js';

const QUICK = 150000, DEEP = 1000000;
const app = document.getElementById('app');
const pool = new Pool();
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (s, r = app) => r.querySelector(s);
const num = (x, d = 1) => x.toFixed(d).replace('.', ',');
const FIG = { K: '♚', Q: '♛', R: '♜', B: '♝', N: '♞' };
const fig = s => esc(s).replace(/[KQRBN]/g, c => `<i class="fig">${FIG[c]}\uFE0E</i>`);
const rich = t => esc(t).replace(/\{([^}]*)\}/g, (_, s) => `<b class="mv">${fig(s)}</b>`);
const TC = { bullet: 'Bullet', blitz: 'Blitz', rapid: 'Rapide', daily: 'Journalière' };
const icon = (cls, extra = '') => `<span class="ic ${extra}" style="background:${CLASSES[cls].couleur}">${CLASSES[cls].signe}</span>`;

const pref = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('ae:' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('ae:' + k, JSON.stringify(v)); } catch { /* stockage refusé */ } },
};
let book = null;
const bookReady = fetch('openings.json').then(r => r.json()).then(b => { book = b; }).catch(() => {});

const ERR = {
  inconnu: 'Ce pseudo n’existe pas sur chess.com. Vérifie l’orthographe.',
  reseau: 'Impossible de joindre chess.com. Vérifie ta connexion, puis réessaie.',
  limite: 'Chess.com reçoit trop de demandes. Réessaie dans une minute.',
  chesscom: 'Chess.com ne répond pas correctement. Réessaie dans quelques minutes.',
};
const errText = e => ERR[e.message] || 'Une erreur est survenue. Réessaie.';

// --- Navigation ------------------------------------------------------------
let leave = null;
function route() {
  leave?.(); leave = null;
  const user = pref.get('pseudo'), [, page, id, sub] = location.hash.split('/');
  if (!user) return welcome();
  if (page === 'partie' && id) return game(id, sub === 'coups');
  if (page === 'ouvertures') { leave = ouvertures({ app, $, esc, fig, rich, icon, pool, pref, tabs, go }, id, sub); return; }
  if (page === 'compte') return welcome(user);
  return home(user);
}
addEventListener('hashchange', route);
const tabs = on => `<div class="tabs"><a href="#/" ${on === 'parties' ? 'aria-current="page"' : ''}>Parties</a><a href="#/ouvertures" ${on === 'ouvertures' ? 'aria-current="page"' : ''}>Ouvertures</a></div>`;
const go = h => { location.hash = h; };

// --- Pseudo ----------------------------------------------------------------
function welcome(current) {
  app.innerHTML = `<form class="welcome">
    <img src="icon-180.png" alt="" width="84" height="84">
    <h1>Analyse tes parties</h1>
    <p>Entre ton pseudo chess.com. Tes parties publiques sont récupérées, puis analysées par Stockfish sur ton téléphone.</p>
    <label for="pseudo">Pseudo chess.com</label>
    <input id="pseudo" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="go" value="${esc(current || '')}" required>
    <p class="err" role="alert"></p>
    <button class="btn main">Voir mes parties</button>
    ${current ? '<button type="button" class="btn ghost" data-back>Annuler</button>' : ''}
    <p class="legal">App personnelle, sans lien avec Chess.com. <a href="https://github.com/paulsawezyn-maker/analyse-echecs" target="_blank" rel="noopener">Code et licences</a></p>
  </form>`;
  $('[data-back]')?.addEventListener('click', () => go('/'));
  $('form').addEventListener('submit', async e => {
    e.preventDefault();
    const u = $('#pseudo').value.trim().toLowerCase(), b = $('.main');
    if (!u) return;
    b.disabled = true; b.textContent = 'Recherche…'; $('.err').textContent = '';
    try {
      await archives(u);
      pref.set('pseudo', u); list = null;
      if (location.hash === '#/' || !location.hash) route(); else go('/');
    } catch (x) { $('.err').textContent = errText(x); b.disabled = false; b.textContent = 'Voir mes parties'; }
  });
}

// --- Liste des parties -----------------------------------------------------
let list = null; // { user, months, next, games }
async function more() {
  const l = list, before = l.games.length;
  while (l.next < l.months.length && l.games.length < before + 15) l.games.push(...await month(l.user, l.months[l.next++]));
}
// Nouvelles parties depuis le dernier chargement, sans vider la liste. Renvoie true s'il y en a.
async function fresh() {
  const l = list;
  if (!l || l.busy) return false;
  l.busy = true;
  try {
    const months = await archives(l.user), added = months.filter(m => !l.months.includes(m));
    // Autour d'un changement de mois, une partie peut encore arriver dans le mois précédent.
    const voir = new Set([...added, ...months.slice(0, added.length || new Date().getUTCDate() < 3 ? 2 : 1)]);
    const got = (await Promise.all([...voir].map(m => month(l.user, m)))).flat().sort((a, b) => b.end - a.end);
    const known = new Set(l.games.map(uuid)), neu = got.filter(g => !known.has(uuid(g)));
    l.games.unshift(...neu); l.months = months; l.next += added.length;
    if (!months.offline) l.at = Date.now();
    return neu.length > 0;
  } finally { l.busy = false; }
}
const onHome = () => location.hash.length <= 2 && !!pref.get('pseudo');
// L'iPhone garde l'app en mémoire : sans ça, la liste resterait celle de la dernière ouverture.
async function check() {
  if (document.hidden || !onHome() || !list) return;
  const l = list;
  try {
    const neu = await fresh();
    if (list !== l || !onHome()) return;
    if (neu) home(l.user); else stamp();
  } catch { /* prochain essai dans quelques secondes */ }
}
const stamp = () => { const e = $('.stamp'); if (e && list?.at) e.textContent = `Vérifié à ${new Date(list.at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}, mise à jour automatique`; };
document.addEventListener('visibilitychange', check);
addEventListener('pageshow', e => { if (e.persisted) check(); });
setInterval(check, 15000);

async function home(user) {
  leave?.(); leave = null;
  const sums = allSummaries(), stale = !!list && Date.now() - (list.at || 0) > 5000;
  if (!list) {
    app.innerHTML = `<header class="top"><h1>Mes parties</h1></header><p class="note">Récupération de tes parties…</p>`;
    try {
      const l = { user, months: await archives(user), next: 0, games: [] };
      list = l; await more();
      if (!l.months.offline) l.at = Date.now();
    } catch (e) {
      list = null;
      if (location.hash.length > 2) return;
      app.innerHTML = `<header class="top"><h1>Mes parties</h1></header><p class="note">${errText(e)}</p><div class="pad"><button class="btn main" data-r>Réessayer</button><button class="btn ghost" data-c>Changer de pseudo</button></div>`;
      $('[data-r]').onclick = () => home(user); $('[data-c]').onclick = () => go('/compte');
      return;
    }
    if (location.hash.length > 2) return;
  }
  const done = await sums;
  if (!onHome()) return;
  const f = pref.get('filtre', 'tout');
  const kinds = ['blitz', 'rapid', 'bullet', 'daily'].filter(k => list.games.some(g => g.tc === k));
  const shown = list.games.filter(g => f === 'tout' || g.tc === f);
  let day = '', rows = '';
  for (const g of shown) {
    const d = new Date(g.end * 1000).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
    if (d !== day) { rows += `<h2 class="day">${d}</h2>`; day = d; }
    const white = isWhite(g), me = white ? g.w : g.b, op = white ? g.b : g.w, r = result(me, op), s = done[g.id] || done[uuid(g)];
    rows += `<a class="game" href="#/partie/${g.id}">
      <span class="res ${r.k}">${r.s}</span>
      <span class="who"><b>${esc(op.n)}</b> <small>${op.r}</small><br><small>${TC[g.tc]} · ${white ? 'Blancs' : 'Noirs'} · ${r.t}</small></span>
      ${s ? `<span class="acc">${num(white ? s.w : s.b)}<small>précision</small></span>` : '<span class="todo">Analyser</span>'}</a>`;
  }
  app.innerHTML = `<header class="top"><h1>Mes parties</h1><button class="link" data-c>${esc(user)}</button></header>${tabs('parties')}
    ${list.months.offline ? '<p class="note">Hors ligne : voici les parties déjà récupérées.</p>' : ''}
    <div class="chips" role="group" aria-label="Cadence">${['tout', ...kinds].map(k => `<button aria-pressed="${k === f}" data-f="${k}">${k === 'tout' ? 'Toutes' : TC[k]}</button>`).join('')}<button data-r aria-label="Actualiser">↻</button></div>
    <p class="stamp"></p>
    ${rows || '<p class="note">Aucune partie dans cette cadence pour les mois chargés.</p>'}
    ${list.next < list.months.length ? '<div class="pad"><button class="btn ghost" data-m>Parties plus anciennes</button></div>' : ''}`;
  $('[data-c]').onclick = () => go('/compte');
  $('[data-r]').onclick = async e => {
    const b = e.currentTarget; b.disabled = true; $('.stamp').textContent = 'Recherche de nouvelles parties…';
    try { await fresh(); } catch (x) { if (b.isConnected) { $('.stamp').textContent = errText(x); b.disabled = false; } return; }
    if (onHome()) home(user);
  };
  stamp();
  app.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { pref.set('filtre', b.dataset.f); home(user); });
  $('[data-m]')?.addEventListener('click', async e => {
    e.target.disabled = true; e.target.textContent = 'Chargement…';
    const y = scrollY;
    try { await more(); } catch (x) { e.target.textContent = errText(x); e.target.disabled = false; return; }
    if (location.hash.length > 2) return;
    await home(user); scrollTo(0, y);
  });
  scrollTo(0, homeY);
  const keep = () => { homeY = scrollY; };
  addEventListener('scroll', keep, { passive: true });
  leave = () => removeEventListener('scroll', keep);
  if (stale) check();
}
let homeY = 0;
const isWhite = g => g.w.n.toLowerCase() === pref.get('pseudo');
function result(me, op) {
  const how = { checkmated: 'mat', resigned: 'abandon', timeout: 'temps écoulé', abandoned: 'partie quittée', stalemate: 'pat', agreed: 'nulle par accord', repetition: 'répétition', insufficient: 'matériel insuffisant', timevsinsufficient: 'temps écoulé', '50move': 'règle des 50 coups' };
  if (me.res === 'win') return { k: 'win', s: '+', t: 'gagné, ' + (how[op.res] || 'victoire') };
  if (op.res === 'win') return { k: 'loss', s: '−', t: 'perdu, ' + (how[me.res] || 'défaite') };
  return { k: 'draw', s: '=', t: how[me.res] || 'nulle' };
}

// --- Une partie ------------------------------------------------------------
let cur = null; // partie ouverte : { g, plies, fens, clocks, ev, deep, marks, mine }
async function load(id) {
  if (cur?.g.id === id) return cur;
  let g = list?.games.find(x => x.id === id);
  // Une partie d'abord lue dans le PGN change d'identifiant quand chess.com la publie complètement.
  const saved = await get('bilans', id) || (g && await get('bilans', uuid(g)));
  g ||= saved?.g;
  if (!g) return null;
  const c = new Chess();
  c.loadPgn(g.pgn);
  const h = c.history({ verbose: true });
  if (!h.length) return { empty: true, g };
  const plies = h.map(m => ({ uci: m.from + m.to + (m.promotion || ''), san: m.san, before: m.before, after: m.after }));
  const fens = [h[0].before, ...h.map(m => m.after)];
  const clocks = [...g.pgn.matchAll(/%clk ([\d:.]+)/g)].map(m => m[1].replace(/^0:/, '').replace(/\.\d+$/, ''));
  const ok = saved?.ev?.length === fens.length;
  return { g, plies, fens, clocks, ev: ok ? saved.ev : Array(fens.length).fill(null), deep: ok ? saved.deep : Array(fens.length).fill(false), mine: isWhite(g) ? 0 : 1, marks: null };
}
function mark(p) {
  p.marks = classify(p.plies, p.ev, book);
  p.acc = [accuracy(p.plies, p.ev, 0), accuracy(p.plies, p.ev, 1)];
}
function save(p) {
  return put('bilans', p.g.id, { v: VERSION, g: p.g, ev: p.ev, deep: p.deep, resume: { w: p.acc[0] ?? 100, b: p.acc[1] ?? 100 } });
}

async function game(id, moves) {
  let alive = true;
  leave = () => { alive = false; pool.cancel(id); };
  if (!list && !cur) { // ouverture directe : il faut la liste pour retrouver la partie
    app.innerHTML = '<p class="note">Chargement…</p>';
  }
  let p = await load(id);
  if (!p && !list) {
    try { const user = pref.get('pseudo'); list = { user, months: await archives(user), next: 0, games: [] }; await more(); p = await load(id); } catch { /* message ci-dessous */ }
  }
  await bookReady;
  if (!alive) return;
  if (!p || p.empty) {
    app.innerHTML = `<header class="top"><a class="back" href="#/">‹ Parties</a></header><p class="note">${p ? 'Cette partie ne contient aucun coup.' : 'Partie introuvable. Elle est peut-être plus ancienne que les mois chargés.'}</p>`;
    return;
  }
  cur = p;
  if (p.ev.some(x => !x)) {
    try { await quick(p, () => alive); } catch {
      if (alive) {
        app.innerHTML = `<header class="top"><a class="back" href="#/">‹ Parties</a></header><p class="note">Le moteur d’analyse s’est arrêté. Ferme les autres apps, puis relance l’analyse.</p><div class="pad"><button class="btn main">Relancer</button></div>`;
        pool.failed = 0; $('.btn').onclick = route;
      }
      return;
    }
    if (!alive) return;
  }
  mark(p); save(p);
  const view = moves ? review(p) : summary(p);
  refine(p, () => alive, view);
}

async function quick(p, alive) {
  const op = p.mine ? p.g.w : p.g.b, total = p.fens.length;
  app.innerHTML = `<header class="top"><a class="back" href="#/">‹ Parties</a></header>
    <div class="wait"><div class="board mini"></div><h1>Analyse en cours</h1><p>Contre ${esc(op.n)}, ${Math.ceil(p.plies.length / 2)} coups</p>
    <div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${total}"><i></i></div><p class="count"></p></div>`;
  const cg = board($('.board'), p);
  let n = 0;
  const step = () => {
    if (!alive()) return;
    $('.bar i').style.transform = `scaleX(${n / total})`; $('.bar').setAttribute('aria-valuenow', n);
    $('.count').textContent = `${n} positions sur ${total}`;
    if (n) cg.set({ fen: p.fens[n - 1] });
  };
  n = p.ev.filter(Boolean).length; step();
  await Promise.all(p.fens.map(async (f, i) => {
    if (p.ev[i]) return;
    const t = terminalLine(f);
    if (t) { p.ev[i] = [t, null]; p.deep[i] = true; } else p.ev[i] = await pool.analyse(f, QUICK, p.g.id);
    n++; step();
  }));
}

// Deuxième passe, en arrière-plan : les coups notables d'abord.
function refine(p, alive, view) {
  const hot = i => { const m = p.marks[i], q = p.marks[i - 1]; return [m, q].some(x => x && (BAD.has(x.cls) || x.cls === 'great' || x.cls === 'brilliant')) ? 0 : 1; };
  const todo = p.fens.map((_, i) => i).filter(i => !p.deep[i]).sort((a, b) => hot(a) - hot(b) || a - b);
  let left = todo.length, dirty = false;
  view.progress(left, p.fens.length);
  if (!left) return;
  const flush = () => { if (!dirty) return; dirty = false; mark(p); save(p); if (alive()) view.update(); };
  const timer = setInterval(() => { if (!alive()) return clearInterval(timer); flush(); }, 2500);
  for (const i of todo) pool.analyse(p.fens[i], DEEP, p.g.id).then(l => {
    p.ev[i] = l; p.deep[i] = true; dirty = true; left--;
    if (!left) { clearInterval(timer); flush(); }
    if (alive()) view.progress(left, p.fens.length);
  }, () => {});
}

function board(el, p, moved) {
  return Chessground(el, { orientation: p.mine ? 'black' : 'white', viewOnly: !moved, coordinates: true, fen: p.fens[0],
    movable: { free: false, showDests: true, events: { after: moved } }, premovable: { enabled: false }, draggable: { showGhost: true }, animation: { duration: 180 }, drawable: { enabled: false, visible: true }, highlight: { lastMove: true, check: true } });
}

// Courbe d'avantage : blanc en bas, comme sur chess.com.
function graph(p, at) {
  const n = p.plies.length, W = 1000, H = 160, x = i => i / n * W;
  const w = p.ev.map(([l], i) => p.fens[i].split(' ')[1] === 'w' ? winProb(l) : 1 - winProb(l));
  const y = v => H - 4 - v * (H - 8);
  const dots = p.marks.map((m, i) => i % 2 === p.mine && ['brilliant', 'great', 'mistake', 'miss', 'blunder'].includes(m.cls) ? `<i style="left:${x(i + 1) / W * 100}%;top:${y(w[i + 1]) / H * 100}%;background:${CLASSES[m.cls].couleur}"></i>` : '').join('');
  return `<div class="graph" aria-label="Courbe d’avantage, touche-la pour aller à un coup"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="M0 ${H}L${w.map((v, i) => `${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join('L')}L${W} ${H}Z"/><line x1="0" x2="${W}" y1="${H / 2}" y2="${H / 2}"/></svg>${dots}${at === undefined ? '' : `<u style="left:${x(at) / W * 100}%"></u>`}</div>`;
}
function onGraph(el, p, f) {
  const at = e => { const r = el.getBoundingClientRect(); f(Math.max(0, Math.min(p.plies.length, Math.round((e.clientX - r.left) / r.width * p.plies.length)))); };
  el.onpointerdown = e => { at(e); el.setPointerCapture?.(e.pointerId); el.onpointermove = at; };
  el.onpointerup = el.onpointercancel = () => { el.onpointermove = null; };
}

// --- Bilan -----------------------------------------------------------------
function summary(p) {
  const me = p.mine, sides = [me, 1 - me], names = [p.g.w, p.g.b];
  const r = result(names[me], names[1 - me]);
  const out = sortie(p.plies, me);
  const coup = i => `<b class="mv">${Math.floor(i / 2) + 1}${i % 2 ? '… ' : '.'}${fig(p.plies[i].san)}</b>`;
  const rep = !out ? '' : `<div class="rep"><b>${me ? 'Ta défense française' : 'Ton système de Londres'}</b><p>${out.type === 'moi' ? `Tu as quitté ton répertoire avec ${coup(out.i)}. Il prévoit ${rich(`{${out.attendu.san}}`)}. ${rich(out.attendu.note)}`
    : out.type === 'adverse' ? `Tu as suivi ton répertoire pendant ${out.suivis} coups. Ton adversaire en est sorti avec ${coup(out.i - 1)}.` : `Tu as suivi ton répertoire jusqu’au bout.`}</p>
    ${out.type === 'moi' ? `<a class="btn ghost" href="#/ouvertures/l/${encodeURIComponent(out.attendu.lignes[0])}">Retravailler cette variante</a>` : ''}</div>`;
  const draw = () => {
    const y = scrollY;
    const cnt = (k, s) => p.marks.filter((m, i) => i % 2 === s && m.cls === k).length;
    const last = [...p.marks].reverse().find(m => m.opening);
    app.innerHTML = `<header class="top"><a class="back" href="#/">‹ Parties</a><a class="link" href="${esc(p.g.url)}" target="_blank" rel="noopener">Chess.com ↗</a></header>
      <section class="bilan"><h1>${{ win: 'Victoire', loss: 'Défaite', draw: 'Partie nulle' }[r.k]}</h1>
      <p class="sub">${TC[p.g.tc]}, ${r.t.replace(/^(gagné|perdu), /, '')}${last ? `<br>${esc(last.opening)}` : ''}</p>
      ${graph(p)}
      <a class="btn main" href="#/partie/${p.g.id}/coups">Revoir les coups</a>
      <table><thead><tr><th></th>${sides.map(s => `<th>${esc(names[s].n)}<small>${names[s].r}</small></th>`).join('')}</tr></thead><tbody>
      <tr class="prec"><td>Précision</td>${sides.map(s => `<td><b class="${s ? 'n' : 'b'}">${p.acc[s] === null ? '–' : num(p.acc[s])}</b></td>`).join('')}</tr>
      ${Object.keys(CLASSES).filter(k => k !== 'forced' || cnt(k, 0) + cnt(k, 1)).map(k => `<tr><td>${icon(k)}${CLASSES[k].pluriel}</td>${sides.map(s => { const n = cnt(k, s); return `<td class="${n ? '' : 'zero'}" ${n ? `style="color:${CLASSES[k].couleur}"` : ''}>${s === me && n ? `<button data-k="${k}">${n}</button>` : n}</td>`; }).join('')}</tr>`).join('')}
      </tbody></table>${rep}<p class="refine" aria-live="polite"></p></section>`;
    onGraph($('.graph'), p, i => { start = i; go(`/partie/${p.g.id}/coups`); });
    app.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { start = p.marks.findIndex((m, i) => i % 2 === me && m.cls === b.dataset.k) + 1; go(`/partie/${p.g.id}/coups`); });
    scrollTo(0, y); progress(...prog);
  };
  let prog = [0, 1];
  const progress = (left, total) => { prog = [left, total]; const e = $('.refine'); if (e) e.textContent = left ? `Analyse approfondie : ${Math.round((1 - left / total) * 100)} %` : 'Analyse approfondie terminée'; };
  draw(); scrollTo(0, 0);
  return { update: draw, progress };
}
let start = null; // coup à ouvrir en arrivant sur la revue

// --- Coup par coup ---------------------------------------------------------
function review(p) {
  const names = [p.g.w, p.g.b], me = p.mine, n = p.plies.length;
  let at = start ?? p.at ?? 0;
  // Variante affichée : { title, moves, i, base, from, own }. from = position de la partie d'où elle part, own = jouée par l'utilisateur.
  let line = null;
  start = null;
  const tag = s => `<div class="player"><span class="dot ${s ? 'n' : 'b'}"></span><b>${esc(names[s].n)}</b> <small>${names[s].r}</small><time data-clk="${s}"></time></div>`;
  app.innerHTML = `<div class="review"><header class="top"><a class="back" href="#/partie/${p.g.id}">‹ Bilan</a><span class="refine"></span></header>
    ${tag(1 - me)}<div class="bw"><div class="board"></div><span class="badge"></span><div class="promo" hidden></div></div>
    <div class="eval"><i></i><span></span></div>${tag(me)}
    <section class="coach" aria-live="polite"></section>
    <div class="moves"></div><div class="g"></div>
    <nav><button data-n="first" aria-label="Début">⇤</button><button data-n="prev" aria-label="Coup précédent">‹</button><button data-n="next" aria-label="Coup suivant">›</button><button data-n="err" class="wide">Erreur suivante</button></nav></div>`;
  const cg = board($('.board'), p, (a, b) => moved(a, b));
  document.body.classList.add('fixed');
  const old = leave; leave = () => { old?.(); pool.cancel('var'); pool.cancel('var+'); document.body.classList.remove('fixed'); removeEventListener('keydown', keys); removeEventListener('resize', size); };

  const evalText = (l, black) => {
    if (l.over === 'mat') return black ? '1-0' : '0-1';
    const s = black ? -1 : 1;
    return l.mate !== undefined ? `${l.mate * s > 0 ? '' : '−'}M${Math.abs(l.mate)}` : `${l.cp * s > 0 ? '+' : l.cp * s < 0 ? '−' : ''}${num(Math.abs(l.cp) / 100)}`;
  };
  const badge = (sq, cls) => {
    const b = $('.badge');
    if (!sq) { b.hidden = true; return; }
    let f = sq.charCodeAt(0) - 97, r = 8 - +sq[1];
    if (me) { f = 7 - f; r = 7 - r; }
    b.hidden = false; b.style.cssText = `left:${Math.min(94.5, (f + 1) * 12.5 - 1)}%;top:${Math.max(2.5, r * 12.5 + 1)}%;background:${CLASSES[cls].couleur}`; b.textContent = CLASSES[cls].signe;
  };
  const arrow = u => [{ orig: u.slice(0, 2), dest: u.slice(2, 4), brush: 'green' }];
  const setBoard = (fen, last, shapes, tint) => {
    const c = new Chess(fen), color = c.turn() === 'w' ? 'white' : 'black', dests = new Map();
    for (const m of c.moves({ verbose: true })) dests.set(m.from, [...(dests.get(m.from) || []), m.to]);
    $('.promo').hidden = true;
    cg.cancelMove();
    cg.set({ fen, turnColor: color, movable: { color, dests }, lastMove: last ? [last.slice(0, 2), last.slice(2, 4)] : [], check: c.isCheck(), drawable: { autoShapes: shapes } });
    $('.board').style.setProperty('--last', tint || '#f7ec74');
  };

  const showEval = (ev, black) => {
    const white = black ? 1 - winProb(ev) : winProb(ev);
    $('.eval').classList.remove('off'); $('.eval').classList.toggle('flip', !!me);
    $('.eval i').style.transform = `scaleX(${Math.max(0.02, Math.min(0.98, white))})`;
    $('.eval span').textContent = evalText(ev, black); $('.eval span').className = white >= 0.5 ? 'w' : 'b';
  };

  // --- Variantes : évaluations calculées à la demande, gardées tant que la partie est ouverte.
  const evs = p.varEv ||= new Map(), asked = new Set();
  const lineFen = i => i ? line.moves[i - 1].fen : line.base;
  const evalOf = fen => { const g = p.fens.indexOf(fen); return g >= 0 ? p.ev[g] : evs.get(fen)?.l; };
  function ask(fen, nodes, group) {
    const key = nodes + fen;
    if (asked.has(key) || p.fens.includes(fen) || evs.get(fen)?.nodes >= nodes) return;
    const t = terminalLine(fen);
    if (t) { evs.set(fen, { l: [t, null], nodes: Infinity }); return; }
    asked.add(key);
    pool.urgent(fen, nodes, group).then(l => {
      asked.delete(key);
      if (!(evs.get(fen)?.nodes > nodes)) evs.set(fen, { l, nodes });
      if (line) show(true);
    }, () => { asked.delete(key); });
  }
  function study() {
    const fen = lineFen(line.i);
    ask(fen, QUICK, 'var');
    if (line.own && line.i) ask(lineFen(line.i - 1), QUICK, 'var');
    if (study.fen !== fen) { // l'affinage ne sert qu'à la position regardée
      pool.cancel('var+');
      for (const k of asked) if (k.startsWith(DEEP + '')) asked.delete(k);
      study.fen = fen;
    }
    if (evs.has(fen)) ask(fen, DEEP, 'var+');
  }
  // Note du coup affiché, avec les mêmes règles que pour la partie.
  function lineMark() {
    const from = line.from, cut = from > 30 ? from - 2 : 0;
    const plies = [...p.plies.slice(cut, from), ...line.moves.slice(0, line.i).map((m, i) => ({ uci: m.uci, san: m.san, before: lineFen(i), after: m.fen }))];
    const lines = [...p.ev.slice(cut, from + 1), ...line.moves.slice(0, line.i).map(m => evalOf(m.fen))];
    // Une position pas encore évaluée empêche de noter ce coup, pas de noter les suivants.
    let a = lines.length - 1;
    while (a > 0 && lines[a - 1]) a--;
    if (!lines.at(-1) || a >= plies.length) return null;
    const ps = plies.slice(a);
    return { m: classify(ps, lines.slice(a), cut || a ? null : book).at(-1), ply: ps.at(-1), prev: ps.at(-2), line: lines.at(-2)[0], ev: lines.at(-1)[0] };
  }
  function moved(from, to) {
    const fen = line ? lineFen(line.i) : p.fens[at];
    const c = new Chess(fen), piece = c.get(from);
    if (piece?.type === 'p' && /[18]/.test(to[1])) return promote(piece.color, u => push(fen, from + to + u));
    push(fen, from + to);
  }
  function promote(color, done) {
    const el = $('.promo');
    el.innerHTML = [['q', 'Dame', '♛'], ['r', 'Tour', '♜'], ['b', 'Fou', '♝'], ['n', 'Cavalier', '♞']].map(([k, t, s]) => `<button data-u="${k}" aria-label="${t}"><i class="fig ${color}">${s}\uFE0E</i></button>`).join('');
    el.hidden = false;
    el.onclick = e => { const b = e.target.closest('[data-u]'); el.hidden = true; b ? done(b.dataset.u) : show(); };
  }
  function push(fen, u) {
    const [m] = sanLine(fen, [u]);
    if (!m) return show();
    if (line) {
      if (line.moves[line.i]?.uci !== m.uci) { line.moves = [...line.moves.slice(0, line.i), m]; line.own = true; line.title = 'Ta variante'; }
      line.i++;
    } else if (p.plies[at]?.uci === m.uci) at++; // le coup de la partie : on avance simplement
    else line = { title: 'Ta variante', moves: [m], base: fen, from: at, i: 1, own: true };
    show();
  }

  function show(soft) { // soft : même position, une évaluation vient d'arriver
    p.at = at;
    const nav = q => $(`[data-n="${q}"]`), coach = $('.coach');
    if (line) {
      const m = line.moves[line.i - 1], fen = lineFen(line.i), black = fen.split(' ')[1] === 'b';
      study();
      const ev = evalOf(fen)?.[0], k = line.own && m ? lineMark() : null, cls = k?.m.cls;
      const shapes = k && BAD.has(cls) ? arrow(k.m.best) : [];
      if (soft) cg.setAutoShapes(shapes);
      else setBoard(fen, m?.uci, shapes);
      $('.board').style.setProperty('--last', k ? CLASSES[cls].couleur : '#749bbf');
      k ? badge(m.uci.slice(2, 4), cls) : badge(null);
      if (ev) showEval(ev, black); else $('.eval').classList.add('off');
      const mine = m && (m.color === 'b' ? 1 : 0) === me;
      const say = k ? explain(k.ply, k.m, k.line, k.ev, k.prev, mine).map(rich).join(' ') : line.own && m ? 'Stockfish regarde ce coup…' : '';
      const reply = ev?.pv?.[0], known = line.moves[line.i]?.uci === reply;
      coach.innerHTML = `<div class="head">${k ? icon(cls, 'big') + `<span><b class="mv">${fig(m.san)}</b> <span style="color:${CLASSES[cls].couleur}">${CLASSES[cls].nom}</span><small>${line.title}</small></span>` : `<b>${line.title}</b>`}<button class="link" data-x>Revenir à la partie</button></div>
        ${say ? `<p class="say">${say}</p>` : ''}
        <p class="line">${line.moves.map((x, i) => `<button data-l="${i + 1}" ${i + 1 === line.i ? 'aria-current="true"' : ''}>${fig(x.san)}</button>`).join('')}</p>
        ${reply && !known ? `<div class="acts"><button data-reply>Jouer le meilleur coup ${fig(san(fen, reply))}</button></div>` : ''}`;
      const chip = $('.line [aria-current]');
      if (chip) $('.line').scrollLeft = chip.offsetLeft - $('.line').clientWidth / 2 + chip.offsetWidth / 2;
      $('[data-reply]')?.addEventListener('click', () => push(fen, reply));
      $('[data-x]').onclick = () => { line = null; show(); };
      coach.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { line.i = +b.dataset.l; show(); });
      nav('prev').disabled = nav('first').disabled = !line.i; nav('next').disabled = line.i >= line.moves.length;
      if (!soft) coach.scrollTop = 0;
      return;
    }
    const ply = p.plies[at - 1], m = p.marks[at - 1], ev = p.ev[at][0], black = p.fens[at].split(' ')[1] === 'b';
    const bad = m && BAD.has(m.cls), other = m && m.best && m.best !== ply.uci && !['book', 'forced'].includes(m.cls);
    setBoard(p.fens[at], ply?.uci, bad ? arrow(m.best) : [], m && CLASSES[m.cls].couleur);
    m ? badge(ply.uci.slice(2, 4), m.cls) : badge(null);
    showEval(ev, black);
    for (const s of [0, 1]) { const i = at - 1 - ((at - 1) % 2 === s ? 0 : 1); $(`[data-clk="${s}"]`).textContent = p.clocks[i] || ''; }

    if (!m) coach.innerHTML = `<div class="head"><b>Position de départ</b></div><p>Avance avec la flèche, ou saute directement à ta première erreur. Tu peux aussi déplacer une pièce à tout moment pour essayer un autre coup.</p>`;
    else {
      const mine = (at - 1) % 2 === me;
      const text = explain(ply, m, p.ev[at - 1][0], ev, p.plies[at - 2], mine);
      coach.innerHTML = `<div class="head">${icon(m.cls, 'big')}<span><b class="mv">${fig(ply.san)}</b> <span style="color:${CLASSES[m.cls].couleur}">${CLASSES[m.cls].nom}</span><small>${mine ? 'Ton coup' : 'Coup adverse'}</small></span></div>
        <p>${text.map(rich).join(' ')}</p>
        <div class="acts">${other ? `<button data-line="best">Meilleure suite ${fig(san(ply.before, m.best))}</button>` : ''}${bad && ev.pv?.length ? '<button data-line="punish">Pourquoi c’est mauvais</button>' : ''}${m.cls === 'brilliant' || m.cls === 'great' ? '<button data-line="punish">Voir la suite</button>' : ''}</div>`;
      coach.querySelectorAll('[data-line]').forEach(b => b.onclick = () => {
        const best = b.dataset.line === 'best', base = best ? ply.before : ply.after;
        const pv = best ? p.ev[at - 1][0].pv : ev.pv;
        line = { title: best ? 'Meilleure suite' : b.textContent === 'Voir la suite' ? 'La suite' : 'Comment le punir', moves: sanLine(base, pv), base, from: best ? at - 1 : at, i: 1 };
        show();
      });
    }
    coach.scrollTop = 0;
    nav('prev').disabled = nav('first').disabled = !at; nav('next').disabled = at >= n;
    nav('err').disabled = nextErr() < 0;
    const cm = $('.moves [aria-current]'); cm?.removeAttribute('aria-current');
    const nm = $(`.moves [data-i="${at}"]`);
    if (nm) { nm.setAttribute('aria-current', 'true'); const b = $('.moves'); b.scrollLeft = nm.offsetLeft - b.clientWidth / 2 + nm.offsetWidth / 2; }
    const u = $('.graph u'); if (u) u.style.left = at / n * 100 + '%';
  }
  const nextErr = () => p.marks.findIndex((m, i) => i >= at && i % 2 === me && BAD.has(m.cls));
  const redraw = () => {
    $('.moves').innerHTML = p.plies.map((x, i) => `${i % 2 ? '' : `<span>${i / 2 + 1}.</span>`}<button data-i="${i + 1}" ${i + 1 === at ? 'aria-current="true"' : ''} ${['best', 'excellent', 'good', 'forced', 'book'].includes(p.marks[i].cls) ? '' : `style="color:${CLASSES[p.marks[i].cls].couleur}"`}>${fig(x.san)}</button>`).join('');
    $('.g').innerHTML = graph(p, at);
    onGraph($('.graph'), p, i => { line = null; if (i !== at) { at = i; show(); } });
    if (!line) show();
  };
  $('.moves').onclick = e => { const b = e.target.closest('[data-i]'); if (b) { line = null; at = +b.dataset.i; show(); } };
  function act(k) {
    if (line && k !== 'err') { line.i = k === 'first' ? 0 : Math.max(0, Math.min(line.moves.length, line.i + (k === 'next' ? 1 : -1))); return show(); }
    line = null;
    if (k === 'first') at = 0; else if (k === 'prev') at = Math.max(0, at - 1); else if (k === 'next') at = Math.min(n, at + 1);
    else { const e = nextErr(); if (e >= 0) at = e + 1; }
    show();
  }
  $('nav').onclick = e => { const b = e.target.closest('[data-n]'); if (b && !b.disabled) act(b.dataset.n); };
  const keys = e => { const k = { ArrowLeft: 'prev', ArrowRight: 'next', Home: 'first' }[e.key]; if (k) { e.preventDefault(); act(k); } };
  addEventListener('keydown', keys);
  const size = () => cg.redrawAll();
  addEventListener('resize', size);
  redraw(); scrollTo(0, 0);
  return { update: redraw, progress: (left, total) => { const e = $('.review .refine'); if (e) e.textContent = left ? `Affinage ${Math.round((1 - left / total) * 100)} %` : ''; } };
}

if ('serviceWorker' in navigator && location.hostname !== 'localhost') navigator.serviceWorker.register('sw.js');
navigator.storage?.persist?.();
route();
