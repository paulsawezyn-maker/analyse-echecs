// Parties et bilans gardés sur le téléphone (IndexedDB), plus l'accès à l'API publique de chess.com.
let db;
function open() {
  return db ||= new Promise((ok, ko) => {
    const r = indexedDB.open('analyse-echecs', 1);
    r.onupgradeneeded = () => { r.result.createObjectStore('bilans'); r.result.createObjectStore('mois'); };
    r.onsuccess = () => ok(r.result);
    r.onerror = () => ko(r.error);
  });
}
async function run(store, mode, f) {
  const d = await open();
  return new Promise((ok, ko) => {
    const q = f(d.transaction(store, mode).objectStore(store));
    q.onsuccess = () => ok(q.result);
    q.onerror = () => ko(q.error);
  });
}
// Le stockage peut être refusé (navigation privée) : l'app marche alors sans mémoire.
export const get = (s, k) => run(s, 'readonly', o => o.get(k)).catch(() => undefined);
export const put = (s, k, v) => run(s, 'readwrite', o => o.put(v, k)).catch(() => undefined);

export async function allSummaries() {
  try {
    const [k, v] = await Promise.all([run('bilans', 'readonly', o => o.getAllKeys()), run('bilans', 'readonly', o => o.getAll())]);
    return Object.fromEntries(k.map((x, i) => [x, v[i].resume]).filter(x => x[1]));
  } catch { return {}; }
}

const API = 'https://api.chess.com/pub/player/';
async function lire(url) {
  let r;
  // no-cache : redemande toujours à chess.com si la liste a changé, au lieu de relire la copie du téléphone.
  try { r = await fetch(url, { cache: 'no-cache' }); } catch { throw new Error('reseau'); }
  if (r.status === 404) throw new Error('inconnu');
  if (!r.ok) throw new Error(r.status === 429 ? 'limite' : 'chesscom');
  return r;
}
const json = async url => (await lire(url)).json();
const slim = g => ({
  id: g.url.split('/').pop(), url: g.url, pgn: g.pgn, tc: g.time_class, ctl: g.time_control, end: g.end_time,
  w: { n: g.white.username, r: g.white.rating, res: g.white.result },
  b: { n: g.black.username, r: g.black.rating, res: g.black.result },
});

// Identifiant commun aux deux sources de chess.com : il figure dans la ligne Link du PGN.
export const uuid = g => g.pgn.match(/\[Link "[^"]*\/([^"/]+)"\]/)?.[1] || g.id;

// Parties lues dans le fichier PGN du mois. Il ne donne ni le numéro de partie ni le code du résultat.
const FIN = [[/resign/, 'resigned'], [/checkmate/, 'checkmated'], [/on time/, 'timeout'], [/abandon/, 'abandoned']];
const NULLE = [[/agreement/, 'agreed'], [/repetition/, 'repetition'], [/stalemate/, 'stalemate'], [/timeout/, 'timevsinsufficient'], [/insufficient/, 'insufficient'], [/50/, '50move']];
export function lirePgn(texte) {
  return texte.split(/\n\s*\n(?=\[Event )/).map(pgn => {
    const t = Object.fromEntries([...pgn.matchAll(/^\[(\w+) "(.*)"\]/gm)].map(m => [m[1], m[2]]));
    if (!t.Link || !t.EndTime || t.Variant || !/\n1\. /.test(pgn)) return null;
    const [base, inc] = (t.TimeControl || '').split('+').map(Number), total = base + 40 * (inc || 0);
    const tc = t.TimeControl.includes('/') ? 'daily' : total < 180 ? 'bullet' : total < 600 ? 'blitz' : 'rapid';
    const code = (l, sinon) => l.find(([x]) => x.test(t.Termination || ''))?.[1] || sinon;
    const res = { '1-0': ['win', code(FIN, 'lose')], '0-1': [code(FIN, 'lose'), 'win'] }[t.Result] || [code(NULLE, 'agreed'), code(NULLE, 'agreed')];
    return { id: t.Link.split('/').pop(), url: t.Link, pgn, tc, ctl: t.TimeControl, end: Date.parse(`${t.EndDate.replaceAll('.', '-')}T${t.EndTime}Z`) / 1000,
      w: { n: t.White, r: +t.WhiteElo, res: res[0] }, b: { n: t.Black, r: +t.BlackElo, res: res[1] } };
  }).filter(Boolean);
}

// chess.com ajoute un nouveau mois à sa liste avec des heures de retard, alors que ses parties sont déjà
// disponibles : on demande donc toujours le mois en cours, qu'il soit dans la liste ou non.
const courant = () => { const d = new Date(); return d.getUTCFullYear() + '/' + String(d.getUTCMonth() + 1).padStart(2, '0'); };
const avecCourant = a => a.includes(courant()) ? a : [courant(), ...a];

export async function archives(user) {
  const key = 'liste:' + user;
  try {
    const a = (await json(API + encodeURIComponent(user) + '/games/archives')).archives.map(u => u.split('/').slice(-2).join('/')).reverse();
    put('mois', key, a);
    return avecCourant(a);
  } catch (e) {
    if (e.message === 'inconnu') throw e;
    const c = await get('mois', key);
    if (c) return Object.assign(avecCourant(c), { offline: true });
    throw e;
  }
}
const pgnLu = {};
export async function month(user, m) {
  const key = user + ':' + m, now = new Date();
  const cached = await get('mois', key);
  // Un mois est définitif s'il a été relevé après sa fin.
  const [y, mo] = m.split('/').map(Number), over = Date.UTC(y, mo, 1);
  if (cached && cached.at > over + 864e5) return cached.games;
  const url = API + encodeURIComponent(user) + '/games/' + m;
  try {
    // chess.com sert des copies qui peuvent dater de plus de 20 minutes, mais pas du même âge selon l'adresse.
    // Pour un mois récent on lit donc aussi le PGN, et une partie déjà vue ne disparaît jamais.
    const frais = now < over + 1728e5, relire = frais && !(now - pgnLu[key] < 45000); // le fichier est lourd
    if (relire) pgnLu[key] = +now;
    const [d, pgn] = await Promise.all([json(url).catch(e => { if (frais && e.message === 'inconnu') return { games: [] }; throw e; }),
      relire ? lire(url + '/pgn').then(r => r.text()).then(lirePgn).catch(() => []) : []]);
    const vues = new Map();
    for (const g of [...d.games.filter(g => g.rules === 'chess' && g.pgn).map(slim), ...(cached?.games || []), ...pgn]) if (!vues.has(uuid(g))) vues.set(uuid(g), g);
    const games = [...vues.values()].sort((a, b) => b.end - a.end);
    put('mois', key, { at: +now, games });
    return games;
  } catch (e) {
    if (cached) return cached.games;
    // Mois en cours sans aucune partie : chess.com répond « introuvable ».
    if (e.message === 'inconnu') return [];
    throw e;
  }
}
