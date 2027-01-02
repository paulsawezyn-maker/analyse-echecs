// Répertoires d'ouvertures. Aucun accès à la page : testable avec Node.
// Une ligne = [identifiant, nom, poids, coups]. Le texte entre parenthèses explique le coup qui précède ; {Nf6} = coup à afficher.
// Une même position n'a qu'une explication : elle vaut pour toutes les lignes qui y passent.
// Poids : part des parties (française, ou 1.d4) où la ligne se présente, chez des joueurs Lichess classés 1000-1600, novembre 2026.
import { Chess } from './lib/chess.js';

export const FRANCAISE = {
  id: 'francaise', nom: 'Défense française', court: 'Française', camp: 'b', intro: 'Tu joues les noirs après 1.e4.', parties: '13 512',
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

export const LONDRES = {
  id: 'londres', nom: 'Système de Londres', court: 'Londres', camp: 'w', intro: 'Tu joues les blancs et tu commences par 1.d4.', parties: '58 085',
  // Premiers coups d'un autre système : ne pas les compter comme un oubli dans le bilan d'une partie.
  ailleurs: ['c2c4', 'b1c3', 'e2e4', 'e2e3', 'c1g5', 'g2g3', 'c2c3', 'b1d2'],
  // D'abord les structures les plus fréquentes et les erreurs courantes, ensuite par fréquence.
  dabord: ['ff5-fb5', 'fd6-re8', 'eng-dame', 'fg4-h4', 'ff5-cb4', 'cc6-fd6', 'g6-e4', 'g6-nbd7', 'c5-qb6-h3', 'b6', 'eng-d6', 'ff5-c4'],
  chapitres: [
    { nom: 'Le fou noir sort tôt', sous: 'Fou en f5 ou g4 avant …e6',
      plan: 'Le fou de c8 ne protège plus b7. Joue {c4} puis {Qb3} pour viser b7 et d5. Si le fou est en g4, {Ne5} ou {h3} le font bouger.',
      lignes: [
        ['ff5-fb5', 'Fou en f5, clouage en b5', 0.5, `d4 (Tu occupes le centre et tu ouvres la route à ton fou de c1.) d5 Nf3 (Le cavalier contrôle e5, la case clé du Londres.) Nc6 Bf4 (Le coup du Londres : le fou sort avant {e3}, sinon il resterait enfermé.) Nf6 e3 (Tu soutiens d4 et tu ouvres la diagonale de ton autre fou.) Bf5 Bb5 (Le cavalier c6 est cloué devant son roi. Tu menaces {Ne5}, qui l’attaquerait une deuxième fois. C’est plus fort que {Bd3}.) e6 Ne5 (Deuxième attaquant sur c6. Les noirs doivent réagir tout de suite.) Bd6 Nxc6 (Les noirs ont oublié la menace : tu prends.) bxc6 Bxc6+ (Échec au roi et attaque de la tour a8 en même temps : tu gagnes la tour.)`],
        ['ff5-a6', 'Fou en f5, …a6', 0.3, `d4 d5 Nf3 Nc6 Bf4 Nf6 e3 Bf5 Bb5 a6 Bxc6+ (Tu doubles ses pions c. Ils seront faibles toute la partie.) bxc6 c4 (Tu attaques d5 et tu empêches les noirs de se libérer avec {c5}.)`],
        ['ff5-e6-fd3', 'Fou en f5, échange en d3', 0.4, `d4 d5 Nf3 Nc6 Bf4 Bf5 e3 (Toujours le même schéma : d4 est solide et ton fou de f1 peut sortir.) e6 Bd3 (Tu proposes l’échange du seul fou actif des noirs.) Bxd3 Qxd3 (Ta dame est bien placée et tu peux roquer.) Bd6 Bg3 (Garde ton fou. Si les noirs prennent, {hxg3} ouvre la colonne h pour ta tour.) Nf6 O-O (Ton roi est à l’abri. Ensuite : {Nbd2} et {c4}.)`],
        ['ff5-fd3-cf6', 'Fou en f5, pions f doublés', 0.1, `d4 d5 Nf3 Nc6 Bf4 Bf5 e3 e6 Bd3 Nf6 Bxf5 (Tu prends : les noirs doivent reprendre du pion et abîment leur structure.) exf5 O-O (Roque d’abord. Ses pions f doublés ne partiront pas, tu as le temps.)`],
        ['ff5-cb4', 'Fou en f5, saut en b4', 0.8, `d4 d5 Nf3 Nc6 Bf4 Bf5 e3 Nb4 Na3 (La menace était {Nxc2+}, avec échec et attaque de ta tour. Le cavalier protège c2.) e6 c3 (Tu chasses le cavalier : il a perdu du temps.) Nc6 Qb3 (Ta dame vise b7, que le fou ne garde plus.)`],
        ['cc6-f6', 'Coup …f6', 1.3, `d4 d5 Nf3 Nc6 Bf4 f6 e3 (Les noirs veulent {g5} et {e5}. Ton centre est prêt.) g5 Bg3 (Le fou recule, mais le roi noir n’a plus d’abri.) h5 h3 (Le fou aura la case h2 si le pion avance encore.)`],
        ['cc6-h6', 'Coup …h6', 0.5, `d4 d5 Nf3 Nc6 Bf4 h6 e3 (Les noirs ont perdu un temps. Continue ton développement.) Bf5 Bb5 (Le même clouage qu’avec le cavalier en f6, avec {Ne5} en vue.)`],
        ['ff5-c4', 'Fou en f5, …c6', 0.1, `d4 d5 Nf3 Nf6 Bf4 Bf5 e3 (Ton centre tient, et {c4} arrive.) e6 c4 (Le fou noir a quitté c8 : c’est le moment d’attaquer d5 et de préparer {Qb3}.) c6 Nc3 (Tu ajoutes un attaquant sur d5.) Nbd7 Qb3 (Double cible : b7 et d5.) Qb6 c5 (Tu gagnes de l’espace et tu attaques sa dame.)`],
        ['ff5-fb4', 'Fou en f5, échec en b4', 0.2, `d4 d5 Nf3 Nf6 Bf4 Bf5 e3 e6 c4 Bb4+ Nc3 (Tu pares l’échec en développant une pièce.) O-O Be2 (Prépare le roque avant d’attaquer : ton cavalier c3 est cloué.)`],
        ['ff5-dxc4', 'Fou en f5, pion pris en c4', 0.2, `d4 d5 Nf3 Nf6 Bf4 Bf5 e3 e6 c4 dxc4 Bxc4 (Tu récupères le pion en développant ton fou.) Bd6 Bg3 (Ton fou recule sans quitter la diagonale.) O-O Nc3 (Tu contrôles e4. Ensuite : roque et {Qb3}.)`],
        ['fg4-h3-prise', 'Fou en g4, échange en f3', 0.5, `d4 d5 Nf3 Nc6 Bf4 Nf6 e3 Bg4 h3 (Tu demandes au fou de choisir, et tu donnes la case h2 à ton propre fou.) Bxf3 Qxf3 (Tu as la paire de fous et ta dame est active.) e6 c3 (Tu protèges d4, que ta dame ne surveille plus.) Bd6 Nd2 (Développe-toi. Si les noirs prennent en f4, {Qxf4} met ta dame au centre du jeu.)`],
        ['fg4-h3-fh5', 'Fou en g4, recul en h5', 0.7, `d4 d5 Nf3 Nc6 Bf4 Nf6 e3 Bg4 h3 Bh5 Nbd2 (Ce cavalier soutient l’autre : le clouage ne gêne plus.) e6 c3 (Le triangle c3, d4, e3 : la base solide du Londres.) Bd6 Bxd6 (Ici, échange. Ton pion est déjà en h3 : après {Bg3}, tu ne pourrais plus reprendre avec {hxg3}.) Qxd6 Qb3 (Le fou est parti en h5, donc b7 est sans défense.)`],
        ['fg4-avant-cf6', 'Fou en g4, avant …Cf6', 0.4, `d4 d5 Nf3 Nc6 Bf4 Bg4 e3 (Reste dans ton schéma. {Ne5} ne marche pas ici : le cavalier c6 le prendrait.) e6 h3 (Le fou doit se décider.) Bxf3 Qxf3 (Paire de fous pour toi, et ta dame vise f7.) Bd6 Nc3 (Tu développes et tu regardes b5 et d5.)`],
        ['fg4-prise-directe', 'Fou en g4, échange immédiat', 0.5, `d4 d5 Nf3 Nc6 Bf4 Bg4 e3 Bxf3 Qxf3 (Reprends de la dame : tes pions restent intacts et d5 est attaqué.) e6 c3 (Tu protèges d4, que le cavalier f3 ne garde plus.)`],
        ['fg4-h4', 'Fou en g4 au deuxième coup', 1, `d4 d5 Nf3 Bg4 Ne5 (Le cavalier s’échappe en attaquant le fou. C’est mieux que {Bf4}.) Bh5 g4 (Tu poursuis le fou : il n’a presque plus de cases.) Bg6 h4 (Menace {h5}, qui enfermerait le fou.) f6 Nxg6 (Tu prends le fou et tu abîmes ses pions.) hxg6 Qd3 (Tu attaques g6, que rien ne protège bien.)`],
        ['fg4-ff5', 'Fou en g4 puis f5', 0.4, `d4 d5 Nf3 Bg4 Ne5 Bf5 c4 (Le fou est sorti : attaque d5 et prépare {Qb3}.) e6 Nc3 (Un attaquant de plus sur d5.) Nf6 Qb3 (b7 et d5 sont visés en même temps.)`],
        ['cf6-fg4-fh5', 'Fou en g4 avec …Cf6', 0.1, `d4 d5 Nf3 Nf6 Bf4 Bg4 Ne5 (Le cavalier attaque le fou et s’installe au centre.) Bh5 h3 (Prépare {g4}. Tout de suite, {g4} perdrait un pion, car le cavalier f6 garde la case.) e6 g4 (Maintenant le pion est soutenu.) Bg6 h4 (Menace {h5} : le fou n’aurait plus de case.)`],
        ['cf6-fg4-ff5', 'Fou en g4 puis f5 avec …Cf6', 0.1, `d4 d5 Nf3 Nf6 Bf4 Bg4 Ne5 Bf5 e3 (Tu consolides d4 et tu ouvres la diagonale de ta dame vers g4.) e6 g4 (Ta dame soutient ce pion : tu chasses le fou.) Bg6 h4 (Menace {h5}, qui gagne le fou.) h6 Nxg6 (Tu prends, et les pions autour de son roi sont abîmés.)`],
        ['c6-fg4', 'Coup …c6, fou en g4', 0.9, `d4 d5 Nf3 c6 Bf4 (Aucun besoin de changer : le fou sort avant {e3}.) Bg4 Ne5 (Même réflexe contre tout fou en g4, tant que rien ne peut prendre en e5.) Bh5 g4 (Aucun cavalier noir ne garde g4 : tu peux pousser tout de suite.) Bg6 h4 (Le fou est presque enfermé.)`],
        ['c6-ff5', 'Coup …c6, fou en f5', 1.8, `d4 d5 Nf3 c6 Bf4 Bf5 e3 (Le schéma habituel, puis tu viseras b7.) e6 c4 (Fou sorti, donc {c4} et bientôt {Qb3}.) Nf6 Nc3`],
        ['c6-cf6', 'Par 1…c6', 4, `d4 c6 Nf3 (Un coup utile partout. Les noirs vont presque toujours jouer {d5}.) d5 Bf4 Nf6 e3 (Te voilà dans ton schéma.) Bf5 c4 (Le fou est sorti : attaque d5 et prépare {Qb3}.)`],
        ['ff5-fd6', 'Fou en f5, échange en d6', 5.7, `d4 d5 Nf3 Bf5 Bf4 (Installe ton fou. {c4} est aussi fort, mais tu le joueras juste après.) e6 e3 (Solide, et ton fou de f1 peut sortir.) Bd6 Bxd6 (Ici tu échanges, pour jouer {c4} sans perdre de temps.) Qxd6 c4 (Tu attaques d5. {Qb3} suivra contre b7.)`],
        ['f6-2', 'Coup …f6 au deuxième coup', 1.1, `d4 d5 Nf3 f6 c4 (Ce coup affaiblit e6 et prive le cavalier g8 de sa case : attaque le centre tout de suite.) e6 Nc3 (Un attaquant de plus sur d5.)`],
      ] },
    { nom: 'Structure classique', sous: 'Les noirs jouent …e6',
      plan: 'Fou en d3, cavalier en d2, puis {Ne5}, la case forte du Londres. Ensuite {f4} et l’attaque sur le roi noir. Si on prend ton fou en g3, {hxg3} t’ouvre la colonne h.',
      lignes: [
        ['fd6-re8', 'Le schéma de base', 0.1, `d4 d5 Nf3 Nf6 Bf4 (Le fou sort avant {e3} : c’est toute l’idée du Londres.) e6 e3 (Ton centre tient, et ton fou de f1 est libre.) Bd6 Bg3 (Laisse venir l’échange : {hxg3} ouvrirait la colonne h vers le roi noir.) O-O Bd3 (Le fou vise h7, devant le roi.) c5 c3 (Si les noirs prennent en d4, tu reprends avec un pion.) Nc6 Nbd2 (Le cavalier soutient l’autre et prépare {Ne5}.) Re8 Ne5 (La case forte. Ensuite {f4} pour le soutenir, puis l’attaque.)`],
        ['fd6-b6', 'Le schéma de base, …b6', 0.1, `d4 d5 Nf3 Nf6 Bf4 e6 e3 Bd6 Bg3 O-O Bd3 c5 c3 Nc6 Nbd2 b6 Ne5 (Installe le cavalier avant que les noirs ne jouent {e5}.) Bb7 f4 (Le cavalier est soutenu. Ta dame peut venir en f3, puis h3.)`],
        ['fd6-fxg3', 'Échange en g3', 0.6, `d4 d5 Nf3 Nf6 Bf4 e6 e3 Bd6 Bg3 Bxg3 hxg3 (Reprends toujours vers la colonne h : ta tour vise h7.) O-O Bd3 (Fou et tour visent h7 ensemble.)`],
        ['e6-fd6', 'Échange en g3 avec …Cc6', 1.7, `d4 d5 Nf3 Nc6 Bf4 e6 e3 (Tu gardes ton schéma.) Bd6 Bg3 (Même recul que d’habitude.) Bxg3 hxg3 (La colonne h est ouverte pour ta tour.) Nf6 Nbd2 (Tu gardes de quoi reprendre en e4 et tu soutiens f3.) O-O Bd3 (Tout vise h7. Ensuite {Ne5}.)`],
        ['e6-fd6-fxg3', 'Échange en g3 immédiat', 1.5, `d4 d5 Nf3 e6 Bf4 Bd6 Bg3 Bxg3 hxg3 (Vers le centre et vers la colonne h : ta tour vise déjà h7.) Nf6 e3 (Consolide, puis {Bd3} visera h7.)`],
        ['cc6-fd6', 'Cavaliers sortis, fou en d6', 1.4, `d4 d5 Nf3 Nc6 Bf4 Nf6 e3 e6 Bd3 (Le fou noir est enfermé en c8 : installe le tien face à h7.) Bd6 Bg3 (Garde la tension : {hxg3} t’ouvrirait la colonne h.) O-O Nbd2 (Tu soutiens l’autre cavalier et tu prépares {Ne5}.) Re8 Ne5 (Ton cavalier s’installe avant que les noirs ne poussent {e5}.)`],
        ['fe7', 'Fou en e7', 0.3, `d4 d5 Nf3 Nf6 Bf4 e6 e3 Be7 c3 (Tu soutiens d4 d’avance, car {c5} va arriver.) O-O Bd3 (Le fou vise h7.) c5 Nbd2 (Tu soutiens {Ne5} et {e4}.) Nc6 h3 (Ton fou aura la case h2 contre {Nh5}.) b6 O-O (Tout est en place. Ensuite {Ne5} ou {e4}.)`],
      ] },
    { nom: 'Les noirs attaquent d4', sous: 'Coup …c5',
      plan: 'Réponds à {c5} par {c3} : d4 ne bouge plus. Si les noirs prennent en d4, reprends avec le pion e. Contre {Qb6}, pense à protéger b2.',
      lignes: [
        ['e6-c5-fd6', 'Coup …c5 avec …e6', 0.3, `d4 d5 Nf3 Nf6 Bf4 e6 e3 c5 c3 (Tu soutiens d4 : la chaîne c3, d4, e3 est solide.) Nc6 Nbd2 (Tu te développes et tu prépares {Ne5}.) Bd6 Bg3 (Garde le fou, comme toujours.) O-O Bd3 (Le fou vise h7.) Qe7 Ne5 (Tu empêches {e5}, que la dame préparait.)`],
        ['e6-c5-cxd4', 'Échange en d4 avec …e6', 0.1, `d4 d5 Nf3 Nf6 Bf4 e6 e3 c5 c3 cxd4 exd4 (Reprends du pion e : la colonne e s’ouvre pour ta tour.) Nc6 Bd3 (Le fou se place face au futur roque noir.) Bd6 Bxd6 (Avec la colonne e ouverte, l’échange te laisse la case e5.) Qxd6 O-O (Ensuite {Re1} et {Ne5}.)`],
        ['e6-c4', 'Les noirs avancent en c4', 0.1, `d4 d5 Nf3 Nf6 Bf4 e6 e3 c5 c3 c4 b3 (Attaque tout de suite la chaîne de pions noirs à sa pointe.) cxb3 axb3 (Ta tour a1 a maintenant une colonne ouverte.)`],
        ['c5-qb6-h3', 'Dame en b6', 0.1, `d4 d5 Nf3 Nf6 Bf4 c5 e3 (D’abord consolider d4.) Nc6 c3 (Le centre ne bouge plus.) Qb6 Qc2 (Tu protèges b2. N’abandonne pas ce pion.) e6 h3 (Une case en h2 pour ton fou contre {Nh5}.)`],
        ['c5-qb6-ff5', 'Dame en b6, fou en f5', 0.1, `d4 d5 Nf3 Nf6 Bf4 c5 e3 Nc6 c3 Qb6 Qc2 Bf5 dxc5 (Attention au piège : après {Qxf5}, {Qxb2} gagne ta tour a1. Attaque plutôt sa dame.) Bxc2 cxb6 (Les dames disparaissent et ton pion b6 attaque a7.)`],
        ['c5-fg4', 'Fou en g4', 0.2, `d4 d5 Nf3 Nf6 Bf4 c5 e3 Nc6 c3 Bg4 Nbd2 (Tu soutiens f3 : le clouage ne fait plus mal.) e6 Qb3 (Le fou a quitté c8, donc b7 est une cible.) Qc8 h3 (Tu interroges le fou.)`],
        ['c5-cxd4-fg4', 'Échange rapide, fou en g4', 0.2, `d4 d5 Nf3 Nf6 Bf4 c5 e3 cxd4 exd4 (Reprends du pion e : ta tour aura la colonne e.) Nc6 c3 (d4 est protégé pour de bon.) Bg4 Nbd2 (Tu soutiens f3, puis {Qb3} visera b7.)`],
        ['c5-2', 'Coup …c5 au deuxième coup', 1.7, `d4 d5 Nf3 c5 Bf4 (Tu gardes ton schéma. Ce n’est pas le coup le plus ambitieux, mais tu retombes sur une position connue.) Nc6 e3 (Tu soutiens d4.) Nf6 c3`],
      ] },
    { nom: 'Fou noir en g7', sous: 'Coups …g6 et …Fg7',
      plan: 'Le fou g7 mord sur d4, e3 et c3 : il ne voit rien tant que ton centre tient. Joue {Be2}, {h3} pour garder ton fou en h2, roque, puis {c4} pour gagner de l’espace.',
      lignes: [
        ['g6-nbd7', 'Indienne, cavalier en d7', 2.5, `d4 Nf6 Nf3 (Tu empêches {e5} et tu gardes ton schéma.) g6 Bf4 (Le fou sort, comme toujours.) Bg7 e3 (Ta chaîne d4, e3 bloque le fou g7.) O-O Be2 (Case modeste mais sûre : en d3, le fou subirait {e5} et {e4}.) d6 h3 (Ton fou aura la case h2 contre {Nh5}.) Nbd7 O-O (Ton roi est à l’abri avant d’ouvrir le centre.) Re8 c4 (Tu gagnes de l’espace à l’aile dame.)`],
        ['g6-c5', 'Indienne, coup …c5', 0.1, `d4 Nf6 Nf3 g6 Bf4 Bg7 e3 d6 Be2 (Développement simple, puis le roque.) O-O h3 (La case h2 pour ton fou.) c5 c3 (Le fou g7 vise d4 : soutiens le pion.) Nc6 O-O (Ensuite {Nbd2}, et ta structure tient.)`],
        ['d5-g6', 'Avec …d5', 0.6, `d4 d5 Nf3 Nf6 Bf4 g6 e3 (Tu bloques déjà la diagonale du futur fou g7.) Bg7 Be2 (Simple et solide.) O-O h3 (Case h2 pour ton fou.) c5 c3 (Tu soutiens d4 contre le fou g7.) Nc6 O-O (Ensuite {Nbd2} et {Ne5}.)`],
        ['d5-g6-2', 'Coup …g6 au deuxième coup', 0.6, `d4 d5 Nf3 g6 Bf4 (Le schéma habituel.) Bg7 e3 (Tu fermes la diagonale du fou g7.) Nf6 Be2`],
        ['d6-g6', 'Par 1…d6', 3.5, `d4 d6 Nf3 (Tu contrôles e5, la poussée que les noirs préparent.) Nf6 Bf4 (Ton fou surveille aussi e5.) g6 e3 (Le schéma habituel contre le fou en g7.) Bg7 Be2`],
      ] },
    { nom: 'Gambit Englund', sous: 'Les noirs jouent 1…e5',
      plan: 'Prends le pion, puis joue {Nf3}. Les noirs n’ont que des pièges : si tu te développes calmement, tu gardes un pion d’avance.',
      lignes: [
        ['eng-dame', 'Le piège de la dame', 0.8, `d4 e5 dxe5 (Prends. {Nf3} laisserait filer un pion gratuit.) Nc6 Nf3 (Tu protèges e5 en développant une pièce.) Qe7 Bf4 (Tu gardes le pion. L’échec qui suit est prévu.) Qb4+ Bd2 (Tu pares l’échec et tu attaques la dame. Le pion b2 est un appât.) Qxb2 Nc3 (Le bon coup. Surtout pas {Bc3} : {Bb4} clouerait ton fou et tu perdrais.) Bb4 Rb1 (Ta tour attaque la dame.) Qa3 Nd5 (Ton cavalier menace {Nxc7+} et attaque le fou b4.) Bxd2+ Qxd2 (Ta dame entre en jeu, et c7 est toujours menacé.) Qxa2 Rd1 (Ta tour se met à l’abri. La menace {Nxc7+} reste.)`],
        ['eng-fa5', 'Le piège, fou en a5', 0.1, `d4 e5 dxe5 Nc6 Nf3 Qe7 Bf4 Qb4+ Bd2 Qxb2 Nc3 Bb4 Rb1 Qa3 Nd5 Ba5 Rb5 (Ta tour attaque le fou, et {Nxc7+} est toujours menacé.)`],
        ['eng-cb4', 'Le piège, cavalier en b4', 0.6, `d4 e5 dxe5 Nc6 Nf3 Qe7 Bf4 Qb4+ Bd2 Qxb2 Nc3 Nb4 Nd4 (Tu protèges c2, où les noirs menaçaient de prendre avec échec.)`],
        ['eng-d6', 'Coup …d6', 0.4, `d4 e5 dxe5 d6 Nf3 (Développe-toi plutôt que d’aider les noirs à sortir leurs pièces.) Nc6 exd6 (Tu gardes le pion d’avance.) Bxd6 Nc3 (Sors tes pièces, c’est tout ce qu’il te faut.) Nf6 Bg5 (Tu cloues le cavalier devant la dame.)`],
        ['eng-d6-fg4', 'Coup …d6, fou en g4', 0.5, `d4 e5 dxe5 d6 Nf3 Nc6 exd6 Bxd6 Nc3 Bg4 h3 (Tu interroges le fou. S’il prend en f3, tu as la paire de fous et un pion de plus.)`],
        ['eng-d6-dxe5', 'Coup …d6, échange des dames', 0.1, `d4 e5 dxe5 d6 Nf3 dxe5 Qxd8+ (Le roi noir reprend et ne pourra plus roquer.) Kxd8 Nxe5 (Un pion de plus, et f7 est attaqué avec une fourchette sur le roi et la tour.)`],
        ['eng-d5', 'Coup …d5', 0.2, `d4 e5 dxe5 d5 exd6 (La prise en passant garde ton pion d’avance.) Bxd6 Nf3 (Tu te développes et tu empêches {Qh4}.) Nc6 Nc3`],
        ['eng-fc5-d6', 'Fou en c5, coup …d6', 0.1, `d4 e5 dxe5 Bc5 Nf3 (Tu protèges e5 et tu empêches {Qh4}, qui viserait f2.) d6 exd6 (Prends, tu as deux pions d’avance pour l’instant.) Bxd6 Nc3 (Développe-toi, ton pion d’avance suffit.)`],
        ['eng-fc5-ce7', 'Fou en c5, le piège en f2', 0.8, `d4 e5 dxe5 Bc5 Nf3 d6 exd6 Ne7 Nc3 (Piège ! Après {dxe7}, {Bxf2+} attire ton roi et {Qxd1} prend ta dame. Protège d’abord ta dame avec ce cavalier : la prise en e7 devient une vraie menace.)`],
        ['eng-fc5-cc6', 'Fou en c5, cavalier en c6', 0.2, `d4 e5 dxe5 Bc5 Nf3 Nc6 Nc3 (Le cavalier vise d5 et c7.) Qe7 Nd5 (Tu attaques la dame et c7 en même temps.)`],
        ['eng-f6', 'Coup …f6', 0.3, `d4 e5 dxe5 f6 Nf3 (Ne prends pas trop vite : développe-toi en gardant la pression sur e5.) Nc6 Bf4 (Tu protèges e5 une deuxième fois en sortant ton fou.) fxe5 Nxe5 (Tu reprends avec une pièce bien placée.) Nxe5 Bxe5 (Un pion d’avance et un fou qui domine le centre.)`],
        ['eng-f6-prise', 'Coup …f6, prise en e5', 0.2, `d4 e5 dxe5 f6 Nf3 fxe5 Nxe5 (Ton cavalier est fort au centre, et {Qh5+} devient une menace.) Nf6 Bg5 (Tu cloues le cavalier qui protège h5.) Be7 Nc3 (Toutes tes pièces sortent avec un pion de plus.)`],
      ] },
    { nom: 'Autres premiers coups', sous: '…e6, …g6, …b6, …c5, …f5',
      plan: 'Si les noirs laissent le centre libre, sans {d5} ni {Nf6}, prends-le avec {e4}. Sinon, garde ton schéma du Londres.',
      lignes: [
        ['e6-d5-fd6', 'Par 1…e6, fou en d6', 0.6, `d4 e6 Nf3 (Un coup utile partout : tu verras ensuite la structure des noirs.) d5 Bf4 (Tu reviens au Londres.) Bd6 Bg3 (Comme d’habitude : laisse-les échanger si ça leur plaît.) Nf6 e3 (Te voilà dans le schéma de base.)`],
        ['e6-d5-c5', 'Par 1…e6, coup …c5', 2.6, `d4 e6 Nf3 d5 Bf4 c5 e3 (Tu soutiens d4.) Nc6 c3 (La chaîne c3, d4, e3 est en place.)`],
        ['e6-c5', 'Par 1…e6, coup …c5 direct', 1.1, `d4 e6 Nf3 c5 e3 (Tu soutiens d4.) cxd4 exd4 (Du pion e : ton fou de c1 reste libre.) d5 Bf4 (Et tu retrouves le Londres.)`],
        ['cc6-1', 'Par 1…Cc6', 1.2, `d4 Nc6 Nf3 (Tu empêches {e5}.) d5 Bf4`],
        ['cf6-cc6', 'Par 1…Cf6, cavalier en c6', 0.6, `d4 Nf6 Nf3 Nc6 Bf4 (Le Londres, sans rien changer.) d5 e3`],
        ['cf6-e6-b6', 'Fou noir en b7', 0.1, `d4 Nf6 Nf3 e6 Bf4 (Sors le fou avant {e3}.) b6 e3 (Solide, et ton fou va venir en d3.) Bb7 Bd3 (Tu contrôles e4, la case que vise le fou b7.) Be7 h3 (Case h2 pour ton fou.) O-O O-O (Ensuite {Nbd2}, {c3}, puis {e4}.)`],
        ['cf6-e6-c5', 'Par 1…Cf6, coup …c5', 0.3, `d4 Nf6 Nf3 e6 Bf4 c5 e3 (Tu soutiens d4 avant tout.) cxd4 exd4 (Du pion e, pour ouvrir ta colonne.) Nc6 c3 (d4 est protégé.) d5 Bd3`],
        ['g6-e4', 'Par 1…g6', 1.3, `d4 g6 e4 (Ni {d5} ni {Nf6} : rien ne t’empêche de prendre tout le centre. C’est mieux que le Londres ici.) Bg7 Nf3 (Tu soutiens d4, que vise le fou g7.) d6 Nc3 (Tu soutiens e4.) Nf6 Be2 (Prépare le roque.) O-O O-O (Un grand centre et un roi à l’abri.)`],
        ['g6-e6', 'Par 1…g6, coup …e6', 0.7, `d4 g6 e4 Bg7 Nf3 e6 Nc3 (Tu soutiens e4 et tu regardes d5.) Ne7 h4 (Sans cavalier en f6, rien ne freine ce pion. {h5} ouvrira la colonne de ta tour.)`],
        ['b6', 'Par 1…b6', 0.4, `d4 b6 e4 (Le centre est libre : occupe-le avec deux pions.) Bb7 Bd3 (Tu protèges e4, que vise le fou b7.) e6 Nf3 (Développe-toi et prépare le roque.) Nf6 e5 (Tu chasses le cavalier et tu gagnes de l’espace.)`],
        ['b6-g6', 'Par 1…b6, coup …g6', 0.6, `d4 b6 e4 Bb7 Bd3 g6 Nf3 (Tu soutiens d4 avant que le fou ne vienne en g7.) Bg7 O-O (Un grand centre et un roi à l’abri.)`],
        ['c5-d5-d6', 'Par 1…c5, coup …d6', 0.9, `d4 c5 d5 (Avance au lieu de prendre : ton pion gêne tout le développement noir.) d6 e4 (Un grand centre.) Nf6 Nc3 (Tu soutiens e4 et d5.) g6 Nf3 (Développement naturel.) Bg7 Be2 (Ensuite le roque, et tu as plus d’espace.)`],
        ['c5-d5-e6', 'Par 1…c5, coup …e6', 0.7, `d4 c5 d5 e6 e4 (Tu soutiens d5.) exd5 exd5 (Ton pion d5 coupe le camp noir en deux.) d6 Nf3 (Développe-toi.) Nf6 c4 (d5 est soutenu pour de bon.)`],
        ['c5-d5-cf6', 'Par 1…c5, cavalier en f6', 0.6, `d4 c5 d5 Nf6 Nc3 (Tu protèges d5 et tu prépares {e4}.) d6 e4 (Le grand centre est en place, et d5 est soutenu.)`],
        ['f5', 'Par 1…f5', 1.6, `d4 f5 Nf3 (Tu surveilles e5, affaibli par {f5}.) Nf6 Bf4 (Ton schéma habituel convient très bien.) e6 e3 (Solide.) Be7 Bd3 (Tu vises f5 et h7.) O-O O-O (Ensuite {c4} et {Ne5}.)`],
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
