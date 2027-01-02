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
async function json(url) {
  let r;
  // no-cache : redemande toujours à chess.com si la liste a changé, au lieu de relire la copie du téléphone.
  try { r = await fetch(url, { cache: 'no-cache' }); } catch { throw new Error('reseau'); }
  if (r.status === 404) throw new Error('inconnu');
  if (!r.ok) throw new Error(r.status === 429 ? 'limite' : 'chesscom');
  return r.json();
}
const slim = g => ({
  id: g.url.split('/').pop(), url: g.url, pgn: g.pgn, tc: g.time_class, ctl: g.time_control, end: g.end_time,
  w: { n: g.white.username, r: g.white.rating, res: g.white.result },
  b: { n: g.black.username, r: g.black.rating, res: g.black.result },
});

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
export async function month(user, m) {
  const key = user + ':' + m, now = new Date();
  const cached = await get('mois', key);
  // Un mois est définitif s'il a été relevé après sa fin.
  const [y, mo] = m.split('/').map(Number), over = Date.UTC(y, mo, 1);
  if (cached && cached.at > over + 864e5) return cached.games;
  try {
    const d = await json(API + encodeURIComponent(user) + '/games/' + m);
    const games = d.games.filter(g => g.rules === 'chess' && g.pgn).map(slim).reverse();
    put('mois', key, { at: +now, games });
    return games;
  } catch (e) {
    if (cached) return cached.games;
    // Mois en cours sans aucune partie : chess.com répond « introuvable ».
    if (e.message === 'inconnu') return [];
    throw e;
  }
}
