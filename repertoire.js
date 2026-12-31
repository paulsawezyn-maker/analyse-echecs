// Répertoires d'ouvertures. Aucun accès à la page : testable avec Node.
// Une ligne = [identifiant, nom, poids, coups]. Le texte entre parenthèses explique le coup qui précède ; {Nf6} = coup à afficher.
// Une même position n'a qu'une explication : elle vaut pour toutes les lignes qui y passent.
// Poids : part des françaises où la ligne se présente (13 512 parties Lichess de joueurs classés 1000-1600, novembre 2026).
import { Chess } from './lib/chess.js';

export const FRANCAISE = {
  id: 'francaise', nom: 'Défense française', camp: 'b',
  // Les premières à apprendre : structures de base et erreurs les plus courantes. Les autres suivent par fréquence.
  dabord: ['ech-fd3', 'av-cf3', 'cc3-cf3', 'av-fe2', 'fc4-fb3', 'ech-cc3-fg5', 'av-fd3', 'cc3-fg5', 'e5'],
  chapitres: [
    { nom: 'Variante d’échange', sous: 'Les blancs prennent en d5',
      plan: 'Position symétrique, mais ton fou de c8 est libre. Développe-toi vite, roque, mets une tour en e8 et sors le fou en g4 ou f5.',
      lignes: [
        ['ech-fd3', 'Fou en d3', 2.4, `e4 e6 (La française : tu prépares {d5} pour attaquer le centre au coup suivant.) Nf3 d5 (Tu attaques tout de suite le pion e4. C’est l’idée de toute l’ouverture.) exd5 exd5 (Reprends du pion, pas de la dame. Après {Qxd5}, {Nc3} attaquerait ta dame et ferait gagner un temps aux blancs. En plus, ton fou de c8 est libéré.) d4 Nf6 (Le cavalier va sur sa meilleure case, contrôle e4 et prépare le roque.) Bd3 Bd6 (Le fou vise h2 et libère la place pour roquer.) O-O O-O (Ton roi est à l’abri et ta tour est prête à venir en e8.) Bg5 h6 (Tu demandes au fou de choisir : prendre ou reculer.) Bh4 c6 (Tu soutiens d5 et tu enlèves la case b5 aux blancs. Ensuite : {Re8}, {Bg4} et {Nbd7}.)`],
        ['ech-cc3', 'Cavaliers en c3 et f3', 1, `e4 e6 Nf3 d5 exd5 exd5 d4 Nf6 Nc3 Bb4 (Tu cloues le cavalier c3 : il protège le roi et ne peut plus bouger. Tu contrôles mieux e4.) Bd2 O-O (Le fou annule le clouage. Mets ton roi à l’abri, puis occupe la colonne e.) Be2 Re8 (La colonne e est ouverte : c’est ta tour qui la prend en premier.) O-O c6 (d5 est solidement soutenu. Ensuite : {Bf5} ou {Bg4}, puis {Nbd7}.)`],
        ['ech-fg5', 'Fou en g5 après Cf3', 1.4, `e4 e6 Nf3 d5 exd5 exd5 d4 Nf6 Bg5 Be7 (Tu annules le clouage de ton cavalier et tu prépares le roque.) Bd3 O-O (Roque d’abord. Tes autres pièces suivront sans danger.) O-O Bg4 (Ton fou de c8, souvent le problème de la française, sort librement et cloue le cavalier f3 sur la dame.) Nbd2 c5 (Tu attaques d4, dont le défenseur f3 est cloué.)`],
        ['ech-cc3-fg5', 'Cavalier c3 et fou g5', 3.6, `e4 e6 d4 d5 (Les blancs ont pris le centre : tu le contestes aussitôt en attaquant e4.) exd5 exd5 (Reprends du pion : la dame en d5 serait chassée par {Nc3}. Ton fou de c8 peut maintenant sortir.) Nc3 Nf6 (Tu te développes en défendant d5, que le cavalier c3 attaque.) Bg5 Be7 (Ton cavalier f6 défend d5 : libère-le du clouage.) Nf3 O-O (Ton roi quitte la colonne e, la seule qui soit ouverte.) Bd3 Bg4 (Sors ton fou et cloue le cavalier f3 sur la dame.) O-O c6 (Le cavalier c3 attaque d5 : ce pion le soutient pour de bon. Ensuite : {Nbd7} et {Re8}.)`],
        ['ech-c4', 'Les blancs jouent c4', 0.9, `e4 e6 d4 d5 exd5 exd5 c4 Nf6 (Défends d5 en te développant. Rien ne presse pour prendre en c4.) Nc3 Bb4 (Le cavalier c3 attaque d5 : en le clouant, tu réduis la pression.) Nf3 O-O (Le roi à l’abri, tu pourras ouvrir le centre.) Be2 dxc4 (C’est le bon moment : le fou vient de jouer et doit rejouer pour reprendre. Le pion d4 devient isolé.) Bxc4 Re8+ (Échec sur la colonne ouverte : les blancs doivent s’en occuper avant de roquer.)`],
        ['ech-de2', 'Échec de la dame en e2', 1.2, `e4 e6 Nf3 d5 exd5 exd5 Qe2+ Be7 (Couvre l’échec en développant une pièce. Inutile d’échanger les dames : la leur bloque son propre fou en f1.) d4 Nf6 (Continue ton développement : c’est toi qui es en avance.) Bg5 O-O (Ton roi quitte la colonne e. Maintenant, ce sont leur dame et leur roi qui y sont exposés.) Nc3 Re8 (La tour se place face à la dame. Dès que ton fou e7 bougera, elle sera attaquée à la découverte.)`],
        ['ech-fb5', 'Échec du fou en b5', 1, `e4 e6 Nf3 d5 exd5 exd5 Bb5+ c6 (Tu couvres l’échec, tu attaques le fou et tu soutiens d5 : trois choses en un coup.) Ba4 Bd6 (Le fou prend une bonne diagonale, vers h2.) O-O Ne7 (En e7, le cavalier ferme la colonne e : plus d’échec de la tour avant ton roque.) d4 O-O (Ton roi est en sécurité. Ensuite : {Bg4} ou {Bf5}, puis {Nd7}.)`],
      ] },
    { nom: 'Variante d’avance', sous: 'Les blancs poussent e5',
      plan: 'Les blancs gagnent de l’espace, mais leur pion d4 devient ta cible. Attaque-le avec c5, Cc6, Db6, puis un cavalier en f5.',
      lignes: [
        ['av-fe2', 'Fou en e2 : gagner d4', 1.3, `e4 e6 d4 d5 e5 c5 (Attaque la base de la chaîne de pions. C’est le coup à retenir : si d4 tombe, e5 devient faible.) c3 Nc6 (Un deuxième attaquant sur d4.) Nf3 Qb6 (Un troisième attaquant sur d4, et ta dame regarde aussi b2.) Be2 cxd4 (Échange maintenant : après la reprise, d4 n’a plus de pion pour le défendre.) cxd4 Nh6 (Le cavalier file vers f5, d’où il attaquera encore d4.) O-O Nf5 (d4 est attaqué trois fois : par tes deux cavaliers et ta dame.) Nc3 Nfxd4 (Trois attaquants contre deux défenseurs : tu gagnes le pion.) Nxd4 Qxd4 (Tu as un pion de plus, et e5 est attaqué à son tour.)`],
        ['av-fd3', 'Fou en d3 : le piège', 1, `e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Bd3 cxd4 (Fixe d4 comme cible avant de le prendre.) cxd4 Bd7 (Le piège à connaître : prendre en d4 tout de suite perd ta dame. Après {Nxd4}, {Nxd4}, {Qxd4}, le coup {Bb5+} fait échec et découvre la dame blanche sur la tienne. Avec ton fou en d7, ce ne sera plus un échec.) O-O Nxd4 (Maintenant tu peux prendre : le piège ne marche plus.) Nxd4 Qxd4 (Tu as un pion de plus. Ta dame est active et attaque e5.) Nc3 a6 (Empêche le cavalier de venir en b5. Ne te jette pas sur e5 : {Qxe5} donne la colonne e aux blancs avec {Re1}.)`],
        ['av-fe3', 'Fou en e3 : prends b2', 1.3, `e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Be3 Qxb2 (En sortant, le fou a cessé de défendre b2. Prends le pion.) Nbd2 c4 (N’échange pas en d4 : la position s’ouvrirait et les blancs auraient du jeu contre ta dame. {c4} ferme tout et laisse c3 en cible.) Be2 Qxc3 (Un deuxième pion. Ta dame repartira par a5.)`],
        ['av-b3', 'Les blancs jouent b3', 0.9, `e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 b3 cxd4 (b3 affaiblit la diagonale qui va de d4 à la tour a1. Ouvre la position.) cxd4 Bb4+ (L’échec est possible parce que le pion c3 a disparu.) Bd2 Nxd4 (Tu gagnes d4. Après l’échange, ta dame arrivera en d4 et visera la tour a1.) Nxd4 Qxd4 (Ta dame attaque la tour a1 et le pion e5.) Bxb4 Qxb4+ (Reprends avec échec : tu as un pion net de plus. C’est meilleur que {Qxa1}, qui éloigne ta dame du jeu.)`],
        ['av-ca3', 'Cf3 et c3, cavalier en a3', 1.9, `e4 e6 Nf3 d5 e5 c5 c3 Nc6 (Développe et prépare la pression sur d4, que les blancs vont occuper.) d4 Qb6 Na3 cxd4 (Échange avant que le cavalier n’arrive en c2 pour défendre d4.) cxd4 Bb4+ (Échec possible parce que le pion c3 a disparu : ton fou sort en gagnant un temps.) Bd2 Nge7 (L’autre cavalier vient vers f5 pour attaquer d4. Ensuite, roque.)`],
        ['av-a3', 'Les blancs jouent a3', 0.5, `e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 a3 Bd7 (Les blancs préparent {b4}. Continue ton développement et libère c8 pour ta tour.) b4 cxd4 (Règle la tension tout de suite : la colonne c s’ouvre pour ta tour.) cxd4 Rc8 (La tour prend la colonne ouverte.) Bb2 Na5 (Le cavalier vise c4. Il est imprenable : après {bxa5}, ta dame prend le fou b2.)`],
        ['av-fb5', 'Fou en b5 après c3', 1.6, `e4 e6 d4 d5 e5 c5 c3 Nc6 Bb5 Qb6 (Tu attaques le fou et tu ajoutes un attaquant sur d4.) Bxc6+ bxc6 (Reprends du pion : ton centre se renforce et la colonne b s’ouvre vers b2.) Nf3 Ba6 (Ton fou, d’habitude enfermé, trouve une grande diagonale. Il contrôle f1 et empêche les blancs de roquer.)`],
        ['av-cf3', 'Cf3 et e5, sans c3', 6.7, `e4 e6 Nf3 d5 e5 c5 (Même idée que dans l’avance : prends de l’espace et attaque la case d4 avant que les blancs n’y installent un pion solide.) d4 cxd4 (À retenir : sans pion en c3, prends en d4. Les blancs ne peuvent pas reprendre d’un pion et leur centre disparaît.) Nxd4 Nc6 (Développe-toi en attaquant le cavalier d4.) Nxc6 bxc6 (Reprends du pion : ton centre devient solide et tu pourras jouer {c5}.) Bd3 Ne7 (Le cavalier part vers g6, d’où il attaquera e5.) O-O Ng6 (e5 est attaqué. Ensuite : {Be7} et le roque.)`],
        ['av-dxd4', 'La dame reprend en d4', 2.8, `e4 e6 d4 d5 e5 c5 Nf3 cxd4 Qxd4 Nc6 (La dame blanche sort trop tôt : attaque-la en te développant.) Bb5 Bd7 (Tu décloues ton cavalier, qui menace de nouveau la dame.) Bxc6 bxc6 (Reprends du pion : d5 est renforcé et {c5} chassera bientôt la dame.) O-O Ne7 (Le cavalier sort vers f5 ou g6. Joue ensuite {c5}.)`],
        ['av-dxc5', 'Les blancs prennent en c5', 1, `e4 e6 d4 d5 e5 c5 dxc5 Bxc5 (Reprends en te développant. Le pion e5 a perdu son soutien.) Nf3 Nc6 (Attaque e5, que d4 ne défend plus.) Bd3 Nge7 (Le cavalier part vers g6 pour attaquer e5 à son tour.) O-O Ng6 (Tes deux cavaliers attaquent e5. Ensuite, roque.)`],
        ['av-fb5+', 'Échec du fou en b5', 0.9, `e4 e6 d4 d5 e5 c5 Bb5+ Bd7 (Propose l’échange de ton fou le moins actif, celui que e6 enferme. C’est une bonne affaire pour toi.) Bxd7+ Qxd7 (Reprends de la dame : ton cavalier b8 garde la case c6.) c3 Nc6 (Un deuxième attaquant sur d4.) Nf3 cxd4 (Fixe d4 comme cible.) cxd4 Nge7 (Le cavalier va vers f5, contre d4.)`],
      ] },
    { nom: 'Cavalier en c3 ou d2', sous: 'Les blancs défendent e4',
      plan: 'Réponds à Cc3 par Cf6 : les blancs poussent souvent e5. Recule en d7, puis attaque leur centre avec c5.',
      lignes: [
        ['cc3-cf3', 'Avance e5 puis Cf3', 0.6, `e4 e6 d4 d5 Nc3 Nf6 (Attaque e4 une deuxième fois. C’est plus précis que {c5}, qui permet aux blancs d’échanger et de te laisser un pion isolé en d5.) e5 Nfd7 (Le cavalier recule, mais il soutiendra {c5}.) Nf3 c5 (Comme dans l’avance : attaque d4, la base de la chaîne.) Bb5 Nc6 (Un nouvel attaquant sur d4.) O-O a6 (Demande au fou de se décider.) Bxc6 bxc6 (Reprends du pion : ton centre est renforcé et tu gardes tes deux fous.)`],
        ['cc3-fe3', 'Avance e5 puis Fe3', 2.2, `e4 e6 Nf3 d5 Nc3 Nf6 (Attaque e4 une deuxième fois. {c5} est moins précis : les blancs échangent en d5 et ton pion peut devenir faible.) e5 Nfd7 (Recule en d7 pour soutenir {c5}.) d4 c5 Be3 Nc6 (Augmente la pression sur d4. Tu reprendras en c5 si les blancs échangent.)`],
        ['cc3-f4', 'Avance e5 puis f4', 0.6, `e4 e6 d4 d5 Nc3 Nf6 e5 Nfd7 f4 c5 (Les blancs renforcent e5, alors attaque l’autre pion : d4.) Nf3 Nc6 (Un deuxième attaquant sur d4.) Be3 cxd4 (Échange pour attirer une pièce blanche en d4.) Nxd4 Bc5 (Ton fou se développe en faisant pression sur d4. Ensuite, roque.)`],
        ['cc3-fg5', 'Fou en g5', 1.1, `e4 e6 d4 d5 Nc3 Nf6 Bg5 Be7 (Libère ton cavalier du clouage : sinon {e5} l’attaquerait et il ne pourrait pas partir.) e5 Nfd7 (Recule en proposant l’échange des fous.) Bxe7 Qxe7 (Reprends de la dame, qui se développe et garde l’œil sur g5.) Nf3 O-O (Roque avant d’ouvrir le centre.) Bd3 c5 (Attaque d4. Ta dame en e7 surveille g5, ce qui te protège du sacrifice du fou en h7.)`],
        ['cc3-fd3', 'Fou en d3', 0.5, `e4 e6 d4 d5 Nc3 Nf6 Bd3 c5 (Le fou en d3 empêche la dame de défendre d4 : attaque ce pion.) Nf3 cxd4 (Force le cavalier à reprendre.) Nxd4 e5 (Chasse le cavalier et prends le centre.)`],
        ['cd2', 'Cavalier en d2', 0.7, `e4 e6 d4 d5 Nd2 c5 (Le cavalier en d2 empêche la dame de défendre d4 : attaque ce pion.) exd5 exd5 (Reprends du pion pour garder une présence au centre et libérer ton fou.) Ngf3 Nc6 (Développe et ajoute un attaquant sur d4.) Bb5 Bd6 (Développe ton fou et prépare le roque.) dxc5 Bxc5 (Ton pion d5 est isolé, mais tes pièces sont actives : c’est l’échange de cette variante.) O-O Ne7 (Le cavalier soutient c6 et ferme la colonne e. Ensuite, roque.)`],
      ] },
    { nom: 'Les blancs évitent d4', sous: 'Fc4, e5, d3, f4, Df3…',
      plan: 'Beaucoup de joueurs évitent la théorie. Garde la même idée : d5 tout de suite, reprends du pion, développe-toi et roque.',
      lignes: [
        ['fc4-fb3', 'Fou en c4, puis b3', 4.4, `e4 e6 Bc4 d5 (Attaque le fou et le centre en même temps : les blancs vont perdre un temps.) exd5 exd5 (Reprends du pion : le fou c4 est de nouveau attaqué.) Bb3 Nf6 (Développe-toi en soutenant d5, que le fou vise encore.) d4 Bd6 (Ton fou vise h2 et tu peux roquer au coup suivant.) Nf3 O-O (Ton roi est à l’abri.) O-O h6 (Empêche {Bg5}, qui clouerait ton cavalier f6.)`],
        ['fc4-fb5', 'Fou en c4, puis échec en b5', 0.9, `e4 e6 Bc4 d5 exd5 exd5 Bb5+ c6 (Le fou joue déjà pour la deuxième fois : fais-le bouger encore, tout en soutenant d5.) Bd3 Bd6 (Développe-toi : tu es déjà en avance.) Nf3 Nf6 (Une pièce de plus, et le roque est prêt.) O-O O-O (Tu es très bien sorti de l’ouverture. Ensuite : {Re8} et {Bg4}.)`],
        ['fc4-de2', 'Fou en c4, puis échec en e2', 0.7, `e4 e6 Bc4 d5 exd5 exd5 Qe2+ Be7 (Couvre l’échec. Ton pion d5 attaque toujours le fou c4 : les blancs doivent s’en occuper.) Bb3 Nf6 (Développe-toi et défends d5.) d4 O-O (Ton roi quitte la colonne e, où la dame blanche est maintenant exposée.) Nf3 Re8 (La tour se place face à la dame : un coup de ton fou e7 l’attaquera.)`],
        ['e5', 'e5 tout de suite', 4.3, `e4 e6 e5 d5 (Tu retrouves ta structure : si les blancs jouent {d4}, réponds {c5}, comme dans l’avance. Stockfish préfère un peu {c5} tout de suite, mais {d5} te laisse en terrain connu.) exd6 Bxd6 (Les blancs ont pris en passant : reprends en développant ton fou.) d4 Nf6 (Développe et contrôle e4.) Nf3 O-O (Le roi d’abord.) Bd3 c5 (Attaque d4, leur seul pion au centre.)`],
        ['d3-cd2', 'd3 et Cd2 : jeu lent', 2.7, `e4 e6 d3 d5 (Prends ta part du centre : les blancs te laissent faire.) Nd2 c5 (Gagne de l’espace face à un système lent.) Ngf3 Nc6 (Développe et contrôle d4 et e5.) g3 Nf6 (Mets la pression sur e4.) Bg2 Be7 (Une case simple et solide, pour roquer.) O-O O-O (Ensuite, avance à l’aile dame avec {b5}, pendant que les blancs préparent {e5}.)`],
        ['cf3-d3', 'Cf3 puis d3', 1, `e4 e6 Nf3 d5 d3 c5 (Les blancs jouent lentement : prends de l’espace au centre.) exd5 exd5 (Reprends du pion : tu as deux pions au centre et ton fou de c8 est libre.) Be2 Nc6 (Développe et contrôle d4.) O-O Nf6 (Soutiens d5. Ensuite : {Be7} ou {Bd6}, puis roque.)`],
        ['f4', 'Les blancs jouent f4', 3.2, `e4 e6 f4 d5 (Comme toujours : attaque e4.) e5 c5 (Prends de l’espace et empêche les blancs d’installer un centre tranquille avec {d4}.) Nf3 Nc6 (Contrôle d4, la case importante.) c3 Nh6 (Le cavalier vise f5, une case que les pions blancs ne peuvent pas facilement lui disputer.) d4 Qb6 (Ajoute un attaquant sur d4 : le plan habituel contre l’avance.)`],
        ['df3', 'Dame en f3', 1.7, `e4 e6 Qf3 d5 (Attaque e4 : la dame sortie si tôt ne change pas ton plan.) exd5 exd5 (Reprends : ta dame défend d5, et la dame blanche occupe la case du cavalier.) d4 Nf6 (Développe-toi et défends d5 encore une fois.) Bg5 Be7 (Annule le clouage, puis roque.)`],
        ['cc3-ech', 'Cc3 puis échange', 6.5, `e4 e6 Nc3 d5 (Même idée contre {Nc3} : attaque e4.) exd5 exd5 (Reprends du pion : sur {Qxd5}, le cavalier c3 prendrait ta dame.) Nf3 Nf6 (Développe et défends d5.) d4 Bb4 Bd2 O-O`],
      ] },
  ],
};

export const cle = fen => fen.split(' ').slice(0, 3).join(' ');

// Lignes prêtes à jouer, et table position -> coup attendu.
export function ouvrir(rep) {
  const lignes = [], table = new Map(), notes = new Map();
  rep.chapitres.forEach((ch, c) => ch.lignes.forEach(([id, nom, poids, texte]) => {
    const g = new Chess(), coups = [];
    for (const [, note, san] of texte.matchAll(/\(([^()]*)\)|(\S+)/g)) {
      if (note !== undefined) { notes.set(cle(coups.at(-1).before) + coups.at(-1).uci, note); continue; }
      const m = g.move(san);
      coups.push({ san: m.san, uci: m.from + m.to + (m.promotion || ''), before: m.before, after: m.after, mien: m.color === rep.camp });
    }
    lignes.push({ id, nom, poids, chapitre: c, coups });
  }));
  for (const l of lignes) for (const m of l.coups) {
    m.note = notes.get(cle(m.before) + m.uci) || '';
    if (!m.mien) continue;
    const k = cle(m.before);
    if (!table.has(k)) table.set(k, { ...m, lignes: [] });
    table.get(k).lignes.push(l.id);
  }
  return { ...rep, lignes, table };
}
