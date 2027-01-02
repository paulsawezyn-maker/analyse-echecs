// Entraîneur d'ouvertures : découvrir une variante, la rejouer de mémoire, la revoir à intervalles croissants.
import { Chess } from './lib/chess.js';
import { Chessground } from './lib/chessground.min.js';
import { BAD, CLASSES, classify, explain, san, terminalLine } from './analysis.js';
import { FRANCAISE, LONDRES, ouvrir, cle } from './repertoire.js';

const PAUSES = [1, 3, 7, 14, 30, 60]; // jours avant la prochaine révision
const NOUVELLES = 3; // variantes nouvelles par séance

const SOURCES = [LONDRES, FRANCAISE], prets = {};
export const repertoire = id => prets[id] ||= ouvrir(SOURCES.find(r => r.id === id) || FRANCAISE);
const blancs = r => r.camp === 'w';
// Le répertoire affiché en dernier reste ouvert.
const choisi = pref => SOURCES.find(r => r.id === pref.get('ouverture'))?.id || 'francaise';
const duId = id => SOURCES.find(r => repertoire(r.id).lignes.some(l => l.id === id));

const jour = (plus = 0) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + plus); return +d; };
const lire = pref => pref.get('ouvertures', {});
const due = s => !!s && s.due <= jour();
function noter(pref, id, fautes) {
  const t = lire(pref), s = t[id];
  // Rejouer en avance ne repousse pas la révision ; une faute la ramène à demain.
  if (fautes) t[id] = { boite: 0, due: jour(PAUSES[0]) };
  else if (!s) t[id] = { boite: 0, due: jour(PAUSES[0]) };
  else if (due(s)) { const b = Math.min(s.boite + 1, PAUSES.length - 1); t[id] = { boite: b, due: jour(PAUSES[b]) }; }
  pref.set('ouvertures', t);
  return Math.round((t[id].due - jour()) / 864e5);
}
const dans = j => j <= 0 ? 'aujourd’hui' : j === 1 ? 'demain' : `dans ${j} jours`;

// Où une partie quitte le répertoire. null si elle n'y entre pas vraiment.
export function sortie(plies, camp) {
  const r = repertoire(camp ? 'francaise' : 'londres');
  let suivis = 0;
  for (let i = camp; i < plies.length; i += 2) {
    const e = r.table.get(cle(plies[i].before));
    if (!e) return suivis >= 2 ? { type: 'adverse', suivis, i } : null;
    if (i === 2 && blancs(r) && e.uci !== plies[i].uci) {
      // 2.Ff4 avant Cf3 : même système dans un autre ordre. On reprend dès que la partie rejoint le répertoire.
      if (plies[i].uci === 'c1f4' && plies[1].uci !== 'e7e5') {
        const j = [4, 6, 8].find(n => plies[n] && r.table.has(cle(plies[n].before)));
        if (!j) return null;
        i = j - 2; suivis++;
        continue;
      }
      if (r.ailleurs.includes(plies[i].uci)) return null;
    }
    if (e.uci !== plies[i].uci) return suivis >= 1 ? { type: 'moi', suivis, i, attendu: e } : null;
    suivis++;
  }
  return suivis >= 2 ? { type: 'complet', suivis } : null;
}

export function ouvertures(ctx, sub, id) {
  if (sub === 'l') return ligne(ctx, decodeURIComponent(id || ''));
  if (sub === 'seance') return seance(ctx);
  if (sub === 'surprise') return surprise(ctx);
  return accueil(ctx);
}

function accueil(ctx) {
  const { app, pref, esc, rich, tabs, go } = ctx, r = repertoire(choisi(pref)), t = lire(pref);
  const attente = x => x.id === r.id ? 0 : repertoire(x.id).lignes.filter(l => due(t[l.id])).length;
  const aRevoir = r.lignes.filter(l => due(t[l.id])).length, vues = r.lignes.filter(l => t[l.id]).length;
  const neuves = Math.min(NOUVELLES, r.lignes.length - vues);
  const etat = s => !s ? ['neuf', 'Nouvelle'] : due(s) ? ['due', 'À revoir'] : s.boite >= 3 ? ['su', 'Acquise'] : ['encours', dans(Math.round((s.due - jour()) / 864e5))];
  app.innerHTML = `<header class="top"><h1>Ouvertures</h1></header>${tabs('ouvertures')}
    <div class="chips choix" role="group" aria-label="Ouverture">${SOURCES.map(x => `<button aria-pressed="${x.id === r.id}" data-o="${x.id}">${x.court}${attente(x) ? `<i aria-label="${attente(x)} à revoir">${attente(x)}</i>` : ''}</button>`).join('')}</div>
    <section class="ouv"><h2>${r.nom}</h2><p class="sub">${r.intro} ${vues} variante${vues > 1 ? 's' : ''} vue${vues > 1 ? 's' : ''} sur ${r.lignes.length}.</p>
    <div class="bar"><i style="transform:scaleX(${vues / r.lignes.length})"></i></div>
    ${aRevoir || neuves ? `<button class="btn main" data-g="seance">Séance du jour<small>${[aRevoir && `${aRevoir} à revoir`, neuves && `${neuves} nouvelle${neuves > 1 ? 's' : ''}`].filter(Boolean).join(', ')}</small></button>` : '<p>Rien à revoir aujourd’hui. Tu peux jouer une variante surprise.</p>'}
    <button class="btn ghost" data-g="surprise">Variante surprise<small>L’entraîneur choisit, selon ce que jouent tes adversaires</small></button></section>
    ${r.chapitres.map((ch, c) => `<section class="chap"><h3>${ch.nom}<small>${ch.sous}</small></h3><p>${rich(ch.plan)}</p>
      ${r.lignes.filter(l => l.chapitre === c).sort((a, b) => b.poids - a.poids).map(l => { const [k, s] = etat(t[l.id]); return `<a class="var" href="#/ouvertures/l/${encodeURIComponent(l.id)}"><b>${esc(l.nom)}</b><span class="${k}">${s}</span></a>`; }).join('')}</section>`).join('')}
    <p class="note">Coups vérifiés par Stockfish, fréquences tirées de ${r.parties} parties Lichess de ton niveau.</p>`;
  app.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { pref.set('ouverture', b.dataset.o); accueil(ctx); });
  app.querySelectorAll('[data-g]').forEach(b => b.onclick = () => go('/ouvertures/' + b.dataset.g));
  scrollTo(0, 0);
  return () => {};
}

const tirer = (a, poids) => { let x = Math.random() * a.reduce((s, l) => s + poids(l), 0); return a.find(l => (x -= poids(l)) <= 0) || a.at(-1); };

function ligne(ctx, id) {
  const src = duId(id);
  if (!src) { ctx.go('/ouvertures'); return () => {}; }
  ctx.pref.set('ouverture', src.id);
  const l = repertoire(src.id).lignes.find(x => x.id === id);
  return jouer(ctx, [{ l, voir: true }], 'Variante');
}
function seance(ctx) {
  const r = repertoire(choisi(ctx.pref)), t = lire(ctx.pref);
  const rev = r.lignes.filter(l => due(t[l.id])).sort((a, b) => t[a.id].due - t[b.id].due);
  const neuves = r.lignes.filter(l => !t[l.id]).sort((a, b) => rang(r, a) - rang(r, b) || b.poids - a.poids).slice(0, NOUVELLES);
  const file = [...rev.map(l => ({ l })), ...neuves.map(l => ({ l, voir: true }))];
  if (!file.length) { ctx.go('/ouvertures'); return () => {}; }
  return jouer(ctx, file, 'Séance');
}
const rang = (r, l) => { const i = r.dabord.indexOf(l.id); return i < 0 ? 99 : i; };
let derniere = null;
function surprise(ctx) {
  const suivante = () => { const l = tirer(repertoire(choisi(ctx.pref)).lignes.filter(x => x.id !== derniere), x => x.poids + 0.3); derniere = l.id; return { l, cache: true }; };
  return jouer(ctx, [suivante()], 'Surprise', suivante);
}

// file : variantes à jouer. voir = d'abord montrée coup par coup, cache = nom révélé à la fin.
function jouer(ctx, file, titre, suivante) {
  const { app, $, pool, pref, fig, rich, icon, go } = ctx, r = repertoire(choisi(pref));
  const noir = !blancs(r), eux = noir ? 'blancs' : 'noirs';
  let k = 0, item, l, i, montre, fautes, essais, vivant = true, minuteur = 0, tour = 0;
  document.body.classList.add('fixed');
  app.innerHTML = `<div class="review train"><header class="top"><a class="back" href="#/ouvertures">‹ Ouvertures</a><span class="refine"></span></header>
    <div class="nomv"></div><div class="bw"><div class="board"></div><span class="badge" hidden></span></div>
    <section class="coach" aria-live="polite"></section><nav class="deux"></nav></div>`;
  const cg = Chessground($('.board'), { orientation: noir ? 'black' : 'white', coordinates: true, animation: { duration: 200 }, drawable: { enabled: false, visible: true },
    highlight: { lastMove: true, check: true }, premovable: { enabled: false }, movable: { free: false, showDests: true, events: { after: (a, b) => essayer(a + b) } } });
  const taille = () => cg.redrawAll();
  addEventListener('resize', taille);

  const fleche = u => [{ orig: u.slice(0, 2), dest: u.slice(2, 4), brush: 'green' }];
  function pose(fen, dernier, { libre = false, formes = [], teinte = '#f7ec74' } = {}) {
    const c = new Chess(fen), color = c.turn() === 'w' ? 'white' : 'black', dests = new Map();
    if (libre) for (const m of c.moves({ verbose: true })) dests.set(m.from, [...(dests.get(m.from) || []), m.to]);
    cg.cancelMove();
    cg.set({ fen, turnColor: color, movable: { color: libre ? color : undefined, dests }, lastMove: dernier ? [dernier.slice(0, 2), dernier.slice(2, 4)] : [], check: c.isCheck(), drawable: { autoShapes: formes } });
    $('.board').style.setProperty('--last', teinte);
  }
  function pastille(u, cls) {
    const b = $('.badge');
    if (!u) { b.hidden = true; return; }
    let f = u.charCodeAt(2) - 97, g = 8 - +u[3];
    if (noir) { f = 7 - f; g = 7 - g; }
    b.hidden = false; b.textContent = CLASSES[cls].signe;
    b.style.cssText = `left:${Math.min(94.5, (f + 1) * 12.5 - 1)}%;top:${Math.max(2.5, g * 12.5 + 1)}%;background:${CLASSES[cls].couleur}`;
  }
  const coach = h => { $('.coach').innerHTML = h; $('.coach').scrollTop = 0; };
  const boutons = a => {
    $('nav').innerHTML = a.map(([t, , c], n) => `<button data-b="${n}" class="wide ${c || ''}">${t}</button>`).join('');
    $('nav').querySelectorAll('button').forEach((b, n) => b.onclick = a[n][1]);
  };
  const plusTard = (f, ms) => { clearTimeout(minuteur); minuteur = setTimeout(() => vivant && f(), ms); };

  function charger() {
    item = file[k]; l = item.l; commencer(!!item.voir);
  }
  function commencer(voir) {
    clearTimeout(minuteur); tour++;
    montre = voir; i = 0; fautes = 0; essais = 0;
    $('.refine').textContent = file.length > 1 ? `${titre} : ${k + 1} sur ${file.length}` : titre;
    $('.nomv').innerHTML = `<b>${item.cache ? 'Variante surprise' : `${r.chapitres[l.chapitre].nom} : ${l.nom}`}</b><small>${voir ? 'Découverte' : 'De mémoire'}</small>`;
    pose(l.coups[0].before); pastille(null);
    coach(`<p>${voir ? 'Je te montre chaque coup et son idée. Joue-le sur l’échiquier.' : `À toi de retrouver les coups. Je joue les ${eux}.`}</p>`);
    boutons([]);
    plusTard(adverse, 900);
  }
  const numero = n => `${Math.floor(n / 2) + 1}${n % 2 ? '…' : '.'}`;
  const coupDit = n => `<b class="mv">${numero(n)}${n % 2 ? ' ' : ''}${fig(l.coups[n].san)}</b>`;

  function adverse() { // joue le coup de l'adversaire, puis rend la main
    const m = l.coups[i];
    if (!m) return fin();
    if (m.mien) return aMoi();
    pose(m.after, m.uci); pastille(null); i++;
    aMoi();
  }
  function aMoi() {
    const m = l.coups[i];
    if (!m) return fin();
    essais = 0;
    const avant = l.coups[i - 2], dit = i > 1 && avant?.mien ? `<p class="bon">${icon('best')} ${coupDit(i - 2)} ${rich(avant.note)}</p>` : '';
    const joue = i ? `Les ${eux} jouent ${coupDit(i - 1)}.` : '';
    pose(m.before, l.coups[i - 1]?.uci, { libre: true, formes: montre ? fleche(m.uci) : [] });
    if (montre) coach(`${joue ? `<p class="adv">${joue}</p>` : ''}<div class="head">${icon('book', 'big')}<span>Joue <b class="mv">${fig(m.san)}</b></span></div><p>${rich(m.note)}</p>`);
    else coach(`${dit}<div class="head"><span>${joue} À toi.</span></div>`);
    boutons(montre ? [['Passer à la pratique', () => commencer(false)]] : [['Un indice', indice], ['Voir le coup', solution]]);
  }
  function indice() {
    const m = l.coups[i];
    fautes++;
    cg.setAutoShapes([{ orig: m.uci.slice(0, 2), brush: 'green' }]);
    const p = { p: 'le pion', n: 'le cavalier', b: 'le fou', r: 'la tour', q: 'la dame', k: 'le roi' }[new Chess(m.before).get(m.uci.slice(0, 2)).type];
    coach(`<div class="head"><span>Indice</span></div><p>${m.san.startsWith('O-O') ? 'Pense à la sécurité de ton roi.' : `Il faut jouer ${p} placé en ${m.uci.slice(0, 2)}.`}</p>`);
    boutons([['Voir le coup', solution]]);
  }
  function solution() {
    const m = l.coups[i];
    fautes++; tour++;
    pose(m.before, l.coups[i - 1]?.uci, { libre: true, formes: fleche(m.uci) }); pastille(null);
    coach(`<div class="head">${icon('book', 'big')}<span>Le coup est <b class="mv">${fig(m.san)}</b></span></div><p>${rich(m.note)}</p><p class="adv">Joue-le pour continuer.</p>`);
    boutons([]);
  }

  function essayer(u) {
    const m = l.coups[i];
    if (!m) return;
    if (u === m.uci.slice(0, 4)) {
      tour++; i++;
      pose(m.after, m.uci, { teinte: CLASSES.best.couleur }); pastille(m.uci, 'best');
      cg.setAutoShapes([]);
      const suite = l.coups[i];
      if (!montre) coach(`<p class="bon">${icon('best')} ${coupDit(i - 1)} ${rich(m.note)}</p>`);
      boutons([]);
      return plusTard(suite ? adverse : fin, montre ? 650 : 900);
    }
    rate(m, u);
  }

  async function rate(m, u) {
    const c = new Chess(m.before), n = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: 'q' });
    const uci = n.from + n.to + (n.promotion || ''), t = ++tour, base = i, dernier = l.coups[i - 1];
    essais++;
    pose(n.after, uci, { teinte: '#a5a29d' }); pastille(null);
    const reprendre = () => {
      tour++;
      pose(m.before, dernier?.uci, { libre: true, formes: montre || essais > 1 ? fleche(m.uci) : [] }); pastille(null);
      boutons(essais > 1 || montre ? [] : [['Un indice', indice], ['Voir le coup', solution]]);
    };
    // Au deuxième essai, la réponse est donnée avec son explication.
    const reponse = () => essais > 1 || montre ? `<p>Ici, on joue <b class="mv">${fig(m.san)}</b>. ${rich(m.note)}</p>` : '';
    const cadre = (tete, texte) => { coach(`<div class="head">${tete}</div><p>${texte}</p>${reponse()}`); boutons([['Réessayer', reprendre, 'main']]); };
    const nom = `<b class="mv">${fig(n.san)}</b>`;
    cadre(`<span>${nom} n’est pas le coup prévu</span>`, 'Stockfish regarde ce que vaut ton idée…');
    let compte = true;
    try {
      const evs = await Promise.all([m.before, n.after].map(f => terminalLine(f) ? [terminalLine(f), null] : pool.urgent(f, 150000, 'ouv')));
      if (!vivant) return;
      const plies = [{ uci, san: n.san, before: m.before, after: n.after }], note = classify(plies, evs, null)[0];
      if (!BAD.has(note.cls) && note.loss <= 0.03) { compte = false; if (base === i) essais--; }
      const tiede = compte && !BAD.has(note.cls); // se joue, mais nettement moins bien que le répertoire
      if (tour === t && base === i) {
        if (!compte) cadre(`${icon('good', 'big')}<span>${nom} est jouable</span>`, 'Ce n’est pas une faute, mais ton répertoire prévoit un autre coup. Cherche-le.');
        else if (tiede) { pastille(uci, 'inaccuracy'); cadre(`${icon('inaccuracy', 'big')}<span>${nom} est moins précis</span>`, 'Le coup se joue, mais il te rapporte moins. Ton répertoire a mieux.'); }
        else {
          pastille(uci, note.cls);
          $('.board').style.setProperty('--last', CLASSES[note.cls].couleur);
          // On ne souffle le bon coup qu'au deuxième essai.
          const texte = explain(plies[0], note, evs[0][0], evs[1][0], null, true).filter(x => essais > 1 || montre || !x.includes(`{${san(m.before, note.best)}}`));
          cadre(`${icon(note.cls, 'big')}<span>${nom} <span style="color:${CLASSES[note.cls].couleur}">${CLASSES[note.cls].nom}</span></span>`, texte.map(rich).join(' ') || 'Ce coup laisse passer mieux. Cherche encore.');
        }
      }
    } catch { if (vivant && tour === t) cadre(`<span>${nom} n’est pas le coup prévu</span>`, 'Cherche le coup de ton répertoire.'); }
    if (compte && base === i) fautes++;
  }

  function fin() {
    pastille(null);
    const ch = r.chapitres[l.chapitre], dernier = l.coups.at(-1);
    if (montre) {
      coach(`<div class="head"><span>Voilà toute la variante</span></div><p>${rich(ch.plan)}</p><p class="adv">Rejoue-la maintenant de mémoire : c’est ce qui la fait rester.</p>`);
      return boutons([['Revoir', () => commencer(true)], ['À moi de jouer', () => commencer(false), 'main']]);
    }
    const j = noter(pref, l.id, fautes);
    coach(`<div class="head">${icon(fautes ? 'inaccuracy' : 'best', 'big')}<span>${fautes ? `Terminé, avec ${fautes} hésitation${fautes > 1 ? 's' : ''}` : 'Sans faute'}<small>${ch.nom} : ${l.nom}. À revoir ${dans(j)}.</small></span></div>
      ${dernier.mien ? `<p>${coupDit(l.coups.length - 1)} ${rich(dernier.note)}</p>` : ''}<p><b>Le plan :</b> ${rich(ch.plan)}</p>`);
    if (suivante) file.push(suivante());
    const encore = k + 1 < file.length;
    boutons([[ 'Rejouer', () => commencer(false), fautes ? 'main' : ''], encore ? ['Suivante', () => { k++; charger(); }, fautes ? '' : 'main'] : ['Terminer', () => go('/ouvertures'), fautes ? '' : 'main']]);
  }

  charger();
  return () => { vivant = false; clearTimeout(minuteur); pool.cancel('ouv'); removeEventListener('resize', taille); document.body.classList.remove('fixed'); cg.destroy(); };
}
