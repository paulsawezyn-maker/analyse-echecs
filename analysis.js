// Notation des coups, précision et explications. Aucun accès à la page : testable avec Node.
import { Chess } from './lib/chess.js';

export const VERSION = 1; // à augmenter quand la notation change (les bilans enregistrés sont recalculés)

export const CLASSES = {
  brilliant:  { nom: 'Brillant',       pluriel: 'Brillants',       signe: '!!', couleur: '#26c2a3' },
  great:      { nom: 'Très bon coup',  pluriel: 'Très bons coups', signe: '!',  couleur: '#749bbf' },
  book:       { nom: 'Théorie',        pluriel: 'Théorie',         signe: '≡',  couleur: '#d5a47d' },
  best:       { nom: 'Meilleur coup',  pluriel: 'Meilleurs coups', signe: '★',  couleur: '#81b64c' },
  excellent:  { nom: 'Excellent',      pluriel: 'Excellents',      signe: '✓',  couleur: '#81b64c' },
  good:       { nom: 'Bon coup',       pluriel: 'Bons coups',      signe: '●',  couleur: '#95b776' },
  forced:     { nom: 'Coup forcé',     pluriel: 'Coups forcés',    signe: '→',  couleur: '#96af8b' },
  inaccuracy: { nom: 'Imprécision',    pluriel: 'Imprécisions',    signe: '?!', couleur: '#f7c631' },
  mistake:    { nom: 'Erreur',         pluriel: 'Erreurs',         signe: '?',  couleur: '#ffa459' },
  miss:       { nom: 'Occasion ratée', pluriel: 'Occasions ratées', signe: '×', couleur: '#ff7769' },
  blunder:    { nom: 'Gaffe',          pluriel: 'Gaffes',          signe: '??', couleur: '#fa412d' },
};
export const BAD = new Set(['inaccuracy', 'mistake', 'miss', 'blunder']);

const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const UN = { p: 'un pion', n: 'un cavalier', b: 'un fou', r: 'une tour', q: 'la dame', k: 'le roi' };
const LE = { p: 'le pion', n: 'le cavalier', b: 'le fou', r: 'la tour', q: 'la dame', k: 'le roi' };
const TON = { p: 'ton pion', n: 'ton cavalier', b: 'ton fou', r: 'ta tour', q: 'ta dame', k: 'ton roi' };
const SON = { p: 'son pion', n: 'son cavalier', b: 'son fou', r: 'sa tour', q: 'sa dame', k: 'son roi' };

// --- Évaluations -----------------------------------------------------------
// Une ligne moteur : { cp } ou { mate }, du point de vue du camp au trait, avec pv (coups UCI).
export const PARAMS = { k: 0.0035 };

export function winProb(line, k = PARAMS.k) {
  if (!line) return 0.5;
  if (line.mate !== undefined) return line.mate > 0 ? 1 : 0;
  return 1 / (1 + Math.exp(-k * line.cp));
}

// Position terminée : le moteur ne renvoie rien, on lit le résultat sur l'échiquier.
export function terminalLine(fen) {
  const c = new Chess(fen);
  if (c.isCheckmate()) return { mate: 0, pv: [], over: 'mat' };
  if (c.isStalemate()) return { cp: 0, pv: [], over: 'pat' };
  if (c.isInsufficientMaterial()) return { cp: 0, pv: [], over: 'nulle' };
  return null;
}

// --- Matériel --------------------------------------------------------------
const uci = m => m.from + m.to + (m.promotion || '');
export function play(c, u) {
  try { return c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }); } catch { return null; }
}
function balance(c, color) {
  let s = 0;
  for (const row of c.board()) for (const p of row) if (p) s += p.color === color ? VAL[p.type] : -VAL[p.type];
  return s;
}
// Prises légales du camp au trait. On passe par les fonctions internes de chess.js (version figée dans lib/) :
// moves({ verbose }) recalcule notation et FEN pour chaque coup, trop lent pour explorer des échanges.
const idx = sq => (8 - +sq[1]) * 16 + sq.charCodeAt(0) - 97;
const name = i => 'abcdefgh'[i & 7] + (8 - (i >> 4));
function captures(c, to) {
  const us = c.turn();
  return c._moves({ legal: false }).filter(m => {
    if (!m.captured || (to !== undefined && m.to !== to) || (m.promotion && m.promotion !== 'q')) return false;
    c._makeMove(m);
    const legal = !c._isKingAttacked(us);
    c._undoMove();
    return legal;
  });
}
// Gain net de l'échange que le camp au trait peut lancer sur une case (coups légaux, donc clouages compris).
function trade(c, to, depth = 0) {
  if (depth > 9) return 0;
  const caps = captures(c, to);
  if (!caps.length) return 0;
  const m = caps.reduce((x, y) => VAL[y.piece] < VAL[x.piece] ? y : x);
  c._makeMove(m);
  const reply = trade(c, to, depth + 1);
  c._undoMove();
  return Math.max(0, VAL[m.captured] + (m.promotion ? 8 : 0) - reply);
}
const exchange = (c, sq) => ({ gain: trade(c, idx(sq)) });
// Meilleure prise disponible pour le camp au trait.
function bestCapture(c) {
  let best = { gain: 0 };
  const seen = new Set();
  for (const m of captures(c)) {
    if (seen.has(m.to)) continue;
    seen.add(m.to);
    const gain = trade(c, m.to);
    if (gain > best.gain) best = { gain, sq: name(m.to), piece: m.captured };
  }
  return best;
}
// Même question, mais pour le camp qui n'a pas le trait.
function withTurn(fen, color) {
  if (new Chess(fen).isCheck()) return null; // passer son tour en échec donnerait une position illégale
  const f = fen.split(' ');
  f[1] = color; f[3] = '-';
  try { return new Chess(f.join(' ')); } catch { return null; }
}
// Solde matériel après la variante, une fois les prises en cours terminées.
function materialAfter(fen, pv, color, max = 6) {
  const c = new Chess(fen);
  const start = balance(c, color);
  let i = 0;
  for (; i < pv.length; i++) {
    if (i >= max && !c.isCheck()) break;
    if (!play(c, pv[i])) break;
  }
  const e = c.isGameOver() ? 0 : bestCapture(c).gain;
  return balance(c, color) - start + (c.turn() === color ? e : -e);
}

// --- Notation des coups ----------------------------------------------------
// plies : [{ uci, before, after }], lines[i] = [meilleure ligne, deuxième ligne] de la position i.
export function classify(plies, lines, book) {
  const out = [];
  let inBook = true;
  for (let i = 0; i < plies.length; i++) {
    const p = plies[i], [b1, b2] = lines[i], next = lines[i + 1][0];
    const before = winProb(b1);
    let after = 1 - winProb(next);
    if (next.over === 'mat') after = 1;
    const c = new Chess(p.before);
    const legal = c._moves().length;
    const isBest = b1.pv[0] === p.uci;
    const loss = isBest ? 0 : Math.max(0, before - after);
    const prev = out[i - 1];
    const r = { before, after: isBest ? Math.max(after, before) : after, loss, best: b1.pv[0] };
    const opening = book && book[p.after.split(' ').slice(0, 2).join(' ')];
    if (inBook && opening !== undefined && book) r.opening = opening || prev?.opening || 'début classique'; else inBook = false;

    const mateFor = b1.mate !== undefined && b1.mate > 0;
    const mateNow = next.over === 'mat' || (next.mate !== undefined && next.mate <= 0);

    if (r.opening) r.cls = 'book';
    else if (legal === 1) r.cls = 'forced';
    else {
      if (isBest || next.over === 'mat') r.cls = 'best';
      else if (loss <= 0.02) r.cls = 'excellent';
      else if (loss <= 0.06) r.cls = 'good';
      else if (loss <= 0.09) r.cls = 'inaccuracy';
      else if (loss <= 0.20) r.cls = 'mistake';
      else r.cls = 'blunder';

      // Un mat raté dans une position toujours gagnante n'est pas une gaffe.
      if (mateFor && !mateNow && after > 0.9 && BAD.has(r.cls)) r.cls = 'good';
      // Occasion ratée : l'adversaire vient de se tromper, on n'en profite pas, sans être perdu pour autant.
      // Mat court raté ou permis : signalé même si la partie était déjà jouée.
      if (!isBest && mateFor && b1.mate <= 3 && !mateNow && after > 0.6) r.cls = 'miss';
      if (!isBest && b1.mate === undefined && next.mate > 0 && next.mate <= 3 && !(loss > 0.20)) r.cls = 'mistake';

      if (next.over === 'pat' && before > 0.7) r.cls = 'blunder';
      else {
        const bad = r.cls === 'mistake' || r.cls === 'blunder';
        const chance = prev && (prev.loss >= 0.10 || (mateFor && b1.mate <= 3));
        if (bad && chance && (r.cls === 'blunder' ? before >= 0.55 : before >= 0.6 && after >= 0.4)) r.cls = 'miss';
        // Gaffe : le coup coûte vraiment du matériel (ou un mat). Sinon, même coûteux, chess.com parle d'erreur.
        else if (r.cls === 'blunder' && !(next.mate > 0) && materialAfter(p.before, [p.uci, ...(next.pv || [])], c.turn(), 7) > -2) r.cls = 'mistake';
      }

      if ((r.cls === 'best' || (r.cls === 'excellent' && loss <= 0.01)) && b2) {
        const second = winProb(b2);
        const sac = sacrifice(p);
        if (sac && after >= 0.5 && second < 0.97) { r.cls = 'brilliant'; r.sac = sac; }
        else if (r.cls === 'best') {
          // Punir une erreur adverse compte plus facilement que tenir une position calme.
          const gap = before - second, punish = prev && prev.loss >= 0.08;
          const to = p.uci.slice(2, 4), recapture = prev && plies[i - 1].uci.slice(2, 4) === to && new Chess(plies[i - 1].before).get(to);
          if (!recapture && gap >= (punish ? 0.10 : 0.20) && before >= 0.3 && second < 0.9) r.cls = 'great';
        }
      }
    }
    out.push(r);
  }
  return out;
}

// Vrai sacrifice : après le coup, l'adversaire peut gagner nettement plus que ce qu'on vient de prendre.
function sacrifice(p) {
  const c0 = new Chess(p.before), color = c0.turn();
  const m = play(c0, p.uci);
  if (!m || m.promotion || c0.isGameOver()) return null;
  const taken = m.captured ? VAL[m.captured] : 0;
  const cap = bestCapture(c0);
  if (!cap.gain || cap.piece === 'p' || cap.gain - taken < 1) return null; // une pièce contre deux pions suffit
  // La pièce était déjà perdue avant le coup : ce n'est pas une offre.
  const was = withTurn(p.before, color === 'w' ? 'b' : 'w');
  if (was && cap.sq !== m.to) {
    const had = exchange(was, cap.sq).gain;
    if (had >= cap.gain && !c0.isCheck()) return null;
  }
  return { piece: cap.piece, sq: cap.sq };
}

// --- Précision -------------------------------------------------------------
// Formule ajustée sur 90 parties dont chess.com publie la précision : écart moyen d'environ 3,5 points.
const ACC = { k: 0.002, max: 3000, a: 0.12, base: -48.8, mean: 129.08, harm: 19.99 };
const accProb = l => {
  const cp = l.mate !== undefined ? (l.mate > 0 ? ACC.max : -ACC.max) : Math.max(-ACC.max, Math.min(ACC.max, l.cp));
  return 1 / (1 + Math.exp(-ACC.k * cp));
};
export function accuracy(plies, lines, side) {
  const v = [];
  plies.forEach((p, i) => {
    if (i % 2 !== side) return;
    const b = lines[i][0], loss = b.pv[0] === p.uci ? 0 : Math.max(0, accProb(b) - 1 + accProb(lines[i + 1][0]));
    v.push(Math.exp(-loss / ACC.a));
  });
  if (!v.length) return null;
  const mean = v.reduce((s, x) => s + x, 0) / v.length;
  const harm = v.length / v.reduce((s, x) => s + 1 / Math.max(x, 0.05), 0);
  return Math.max(0, Math.min(100, ACC.base + ACC.mean * mean + ACC.harm * harm));
}

// --- Explications ----------------------------------------------------------
function describeMove(fen, u) {
  const c = new Chess(fen);
  const m = play(c, u);
  return m ? { m, c } : null;
}
export function san(fen, u) { const d = describeMove(fen, u); return d ? d.m.san : u; }
export function sanLine(fen, pv, max = 8) {
  const c = new Chess(fen), out = [];
  for (const u of pv.slice(0, max)) { const m = play(c, u); if (!m) break; out.push({ san: m.san, uci: uci(m), fen: c.fen(), color: m.color }); }
  return out;
}

// Fourchette : la pièce jouée attaque au moins deux cibles qu'elle a intérêt à prendre.
function fork(fen, u) {
  const d = describeMove(fen, u);
  if (!d) return null;
  const { m, c } = d, enemy = m.color === 'w' ? 'b' : 'w';
  if (exchange(c, m.to).gain > 0) return null;
  const targets = [];
  for (const row of c.board()) for (const p of row) {
    if (!p || p.color !== enemy || p.type === 'p' || !c.attackers(p.square, m.color).includes(m.to)) continue;
    if (p.type === 'k' || VAL[p.type] > VAL[m.promotion || m.piece] || !c.attackers(p.square, enemy).length) targets.push(p.type);
  }
  return targets.length >= 2 ? targets.sort((a, b) => (b === 'k' ? 10 : VAL[b]) - (a === 'k' ? 10 : VAL[a])) : null;
}

const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' et ' + a[a.length - 1];
function amount(n) {
  n = Math.round(n);
  if (n >= 8) return 'une dame';
  if (n >= 5) return 'une tour';
  if (n >= 3) return 'une pièce';
  if (n === 2) return 'deux pions, ou l’équivalent';
  return 'un pion';
}
function state(w) {
  if (w >= 0.85) return 'gagnante';
  if (w >= 0.62) return 'meilleure';
  if (w > 0.38) return 'équilibrée';
  if (w > 0.15) return 'difficile';
  return 'perdante';
}

// Ce que rapporte le sacrifice, si l'adversaire l'accepte et que la réponse reprend aussitôt du matériel.
function sacPoint(p, r, next) {
  const [take, back] = next.pv || [];
  if (!take || !back || take.slice(2, 4) !== r.sac.sq) return '';
  const d = describeMove(p.after, take), e = d && describeMove(d.c.fen(), back);
  return e?.m.captured && VAL[e.m.captured] >= 3 ? `Si {${d.m.san}}, alors {${e.m.san}} prend ${LE[e.m.captured]}.` : '';
}

// mine : le coup est-il celui de l'utilisateur ? {x} dans le texte = coup à afficher en notation.
export function explain(p, r, line, next, prevPly, mine) {
  const poss = mine ? TON : SON, tu = mine;
  const color = p.before.split(' ')[1], best = r.best;
  const bestSan = best ? san(p.before, best) : '', parts = [];
  const played = describeMove(p.before, p.uci);
  const Tu = tu ? 'Tu' : 'Ton adversaire';
  const v = (a, b) => tu ? a : b; // conjugaison : tu / il

  if (next.over === 'mat') return ['Échec et mat.'];
  if (next.over === 'pat') return [r.before > 0.7 ? `Pat : la partie est nulle alors que la position était ${state(r.before)}. {${bestSan}} gardait l’avantage.` : 'Pat : la partie est nulle.'];

  if (r.cls === 'book') return [`Coup de théorie : ${r.opening}.`];
  if (r.cls === 'forced') return ['C’était le seul coup légal.'];
  if (r.cls === 'brilliant') return [`${Tu} ${v('laisses', 'laisse')} ${poss[r.sac.piece]} en prise en ${r.sac.sq}, et c’est justifié : la position reste ${state(r.after)}.`,
    next.mate < 0 ? `La suite mène au mat en ${-next.mate}.` : sacPoint(p, r, next) || 'Déroule la suite pour voir ce que rapporte le sacrifice.'];

  const good = !BAD.has(r.cls);
  if (good) {
    if (next.mate !== undefined && next.mate < 0) parts.push(`Mat forcé en ${-next.mate}.`);
    else if (r.cls === 'great') parts.push(`De loin le meilleur coup : la position reste ${state(r.after)}.`);
    const f = fork(p.before, p.uci);
    if (f) parts.push(`Fourchette : ${poss[played.m.piece]} attaque ${list(f.slice(0, 3).map(t => LE[t]))}.`);
    else if (played.m.captured) {
      const e = exchange(new Chess(p.before), p.uci.slice(2, 4));
      const rec = prevPly && prevPly.uci.slice(2, 4) === p.uci.slice(2, 4);
      if (rec) parts.push('Reprise.');
      else if (e.gain >= 1) parts.push(`Gagne ${UN[played.m.captured]}${e.gain < VAL[played.m.captured] ? ' dans l’échange' : ''}.`);
    } else if (/^O-O/.test(played.m.san)) parts.push('Le roi est mis à l’abri.');
    else {
      const was = withTurn(p.before, color === 'w' ? 'b' : 'w'), hung = was && bestCapture(was), now = bestCapture(new Chess(p.after));
      if (hung && hung.gain >= 2 && now.gain < hung.gain - 1) parts.push(`Répond à la menace sur ${poss[hung.piece]} en ${hung.sq}.`);
    }
    if (r.cls === 'excellent' || r.cls === 'good') {
      if (line.mate > 0 && !(next.mate < 0)) parts.push(`{${bestSan}} menait au mat en ${line.mate}.`);
      else parts.push(`{${bestSan}} était ${r.cls === 'good' ? 'un peu ' : 'à peine '}plus précis.`);
    } else if (!parts.length) parts.push('C’est le choix de Stockfish dans cette position.');
    return parts;
  }

  // --- Coup raté : d'abord ce qu'il coûte, ensuite ce qu'il fallait faire.
  const after = next.pv || [], reply = after[0], replySan = reply ? san(p.after, reply) : '';
  // Matériel gagné ou perdu dans chaque variante : on n'annonce que ce qui vient vraiment du coup joué.
  const mat = materialAfter(p.before, [p.uci, ...after], color, 7), gain = best ? materialAfter(p.before, line.pv, color, 7) : 0;
  const loses = mat <= -1 && gain - mat >= 1, wins = gain >= 1 && gain - mat >= 1;
  let cost = false;
  if (next.mate > 0) { parts.push(`Permet un mat en ${next.mate}, qui commence par {${replySan}}.`); cost = true; }
  else if (reply) {
    const c = new Chess(p.after), e = exchange(c, reply.slice(2, 4)), target = c.get(reply.slice(2, 4));
    const f = fork(p.after, reply);
    if (target && e.gain >= 1 && loses) {
      const free = !c.attackers(reply.slice(2, 4), color).length;
      parts.push(`{${replySan}} prend ${poss[target.type]}${free ? ', qui n’est pas ' + (target.type === 'r' || target.type === 'q' ? 'défendue' : 'défendu') : (target.type === 'p' ? '' : ' et gagne du matériel')}.`); cost = true;
    } else if (f && loses) { parts.push(`Permet la fourchette {${replySan}}, qui attaque ${list(f.slice(0, 3).map(t => LE[t]))}.`); cost = true; }
    else if (loses) { parts.push(`Après {${replySan}}, la suite fait perdre ${amount(-mat)}.`); cost = true; }
  }
  if (best) {
    const f = fork(p.before, best), bm = describeMove(p.before, best);
    if (line.mate > 0) parts.push(`{${bestSan}} menait au mat en ${line.mate}.`);
    else if (next.mate > 0 && !(line.mate < 0)) parts.push(`{${bestSan}} l’évitait.`);
    else if (f && wins) parts.push(`{${bestSan}} faisait une fourchette sur ${list(f.slice(0, 3).map(t => LE[t]))}.`);
    else if (bm?.m.captured && wins) parts.push(`{${bestSan}} gagnait ${gain >= VAL[bm.m.captured] ? UN[bm.m.captured] : amount(gain)}.`);
    else if (wins) parts.push(`{${bestSan}} permettait de gagner ${amount(gain)}.`);
    else {
      const was = withTurn(p.before, color === 'w' ? 'b' : 'w'), hung = was && bestCapture(was);
      const solved = hung && hung.gain >= 2 && bm && bestCapture(bm.c).gain < hung.gain - 1;
      parts.push(solved ? `{${bestSan}} réglait la menace sur ${poss[hung.piece]} en ${hung.sq}.` : `{${bestSan}} était plus précis.`);
    }
  }
  const s0 = state(r.before), s1 = state(r.after);
  if (s0 !== s1) parts.push(`La position, ${s0} avant ce coup, devient ${s1} pour ${tu ? 'toi' : 'ton adversaire'}.`);
  else if (!cost) parts.push(`La position reste ${s1}, mais avec moins de marge.`);
  return parts;
}
