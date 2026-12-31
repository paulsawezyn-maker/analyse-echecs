// Plusieurs Stockfish en parallèle, chacun dans son Worker, qui se partagent une file de positions.
const SRC = 'lib/stockfish-19-lite-single.js';
export class Pool {
  constructor(size = Math.max(1, Math.min(3, (navigator.hardwareConcurrency || 2) - 1))) {
    this.queue = []; this.size = size; this.workers = []; this.failed = 0;
  }
  // Renvoie une promesse : [meilleure ligne, deuxième ligne]. `group` sert à tout annuler d'un coup.
  analyse(fen, nodes, group) {
    return new Promise((ok, ko) => { this.queue.push({ fen, nodes, group, ok, ko }); this.pump(); });
  }
  // Position que l'utilisateur regarde : passe devant la file, quitte à remettre un calcul de fond à plus tard.
  urgent(fen, nodes, group) {
    return new Promise((ok, ko) => {
      this.requeue({ fen, nodes, group, ok, ko, urgent: true });
      this.pump();
      if (this.workers.some(w => w.ready && !w.job) || this.workers.some(w => w.job?.again)) return;
      const w = this.workers.find(x => x.job && !x.job.urgent && !x.job.dead);
      if (w && this.queue[0]?.urgent) { w.job.again = true; w.postMessage('stop'); }
    });
  }
  // Avant les calculs de fond, après les urgences déjà en attente.
  requeue(j) {
    const i = this.queue.findIndex(x => !x.urgent);
    this.queue.splice(i < 0 ? this.queue.length : i, 0, j);
  }
  cancel(group) {
    this.queue = this.queue.filter(j => j.group !== group);
    for (const w of this.workers) if (w.job?.group === group) { w.job.dead = true; w.postMessage('stop'); }
  }
  pump() {
    while (this.workers.length < this.size && this.workers.length < this.queue.length + this.workers.filter(w => w.job).length) this.spawn();
    for (const w of this.workers) if (w.ready && !w.job && this.queue.length) this.start(w);
  }
  start(w) {
    const j = w.job = this.queue.shift();
    w.lines = [null, null];
    w.postMessage('position fen ' + j.fen);
    w.postMessage('go nodes ' + j.nodes);
  }
  spawn() {
    const w = new Worker(SRC);
    this.workers.push(w);
    w.onmessage = e => {
      const l = String(e.data);
      if (l === 'readyok') { w.ready = true; return this.pump(); }
      if (l.startsWith('info') && !/bound/.test(l)) {
        const m = l.match(/multipv (\d+) score (cp|mate) (-?\d+).* pv (.*)/);
        if (m && w.lines) w.lines[m[1] - 1] = { [m[2]]: +m[3], pv: m[4].trim().split(' ').slice(0, 12) };
      } else if (l.startsWith('bestmove') && w.job) {
        const j = w.job; w.job = null;
        if (j.again && !j.dead) { j.again = false; this.requeue(j); }
        else if (!j.dead) w.lines[0] ? j.ok(w.lines) : j.ko(new Error('moteur'));
        this.pump();
      }
    };
    w.onerror = e => {
      e.preventDefault?.();
      this.workers = this.workers.filter(x => x !== w);
      w.terminate();
      const j = w.job;
      if (++this.failed > 4) { if (j) j.ko(new Error('moteur')); for (const q of this.queue.splice(0)) q.ko(new Error('moteur')); return; }
      this.size = Math.max(1, this.size - 1); // mémoire insuffisante : on continue avec moins de moteurs
      if (j && !j.dead) this.queue.unshift(j);
      this.pump();
    };
    for (const c of ['uci', 'setoption name MultiPV value 2', 'setoption name Hash value 16', 'isready']) w.postMessage(c);
  }
}
