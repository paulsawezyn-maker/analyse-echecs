# Analyse Échecs

App web installable (iPhone : Safari, Partager, « Sur l'écran d'accueil ») qui récupère les parties publiques d'un pseudo chess.com et les analyse coup par coup avec Stockfish, directement sur le téléphone. Aucun serveur, aucun compte, aucune donnée envoyée ailleurs que la demande de parties à chess.com.

## Variantes et délai

- Dans la revue, toute pièce peut être déplacée : le coup ouvre une variante, évaluée et notée avec les mêmes règles que la partie.
- La liste se met à jour seule quand l'app est ouverte. Chess.com sert des copies qui peuvent dater de 5 à plus de 20 minutes (mesuré). L'app lit donc deux adresses, la liste du mois et son fichier PGN, et garde la plus à jour.

## Entraîneur d'ouvertures

- Défense française (33 variantes, côté noir) et système de Londres (70 variantes, côté blanc). Chacun de tes coups est expliqué. L'entraîneur joue l'adversaire, d'abord en montrant les coups, puis de mémoire.
- Révisions à 1, 3, 7, 14, 30 puis 60 jours. Une faute ramène la variante au lendemain. La progression reste sur le téléphone.
- Fréquences : 13 512 françaises et 58 085 parties commençant par 1.d4 de la [base Lichess](https://database.lichess.org/) (CC0), novembre 2026, joueurs classés 1000 à 1600. Coups vérifiés avec Stockfish ; le répertoire garde parfois un coup un peu moins bien noté mais plus simple à retenir.
- Pour ajouter une ouverture : `repertoire.js` (contenu) ; `trainer.js` contient les écrans.

## Comment les coups sont notés

- Deux passes de Stockfish 19 (version légère) : 150 000 nœuds par position, puis 1 million en arrière-plan.
- Chaque évaluation devient une probabilité de gain. La perte de probabilité donne la note : excellent (2 % au plus), bon (6 %), imprécision (9 %), erreur au-delà. Une gaffe coûte plus de 20 % et fait perdre du matériel ou permet un mat.
- Brillant : bon coup qui laisse vraiment une pièce en prise. Très bon coup : nettement meilleur que tous les autres, surtout s'il punit une erreur. Occasion ratée : erreur adverse non exploitée.
- La précision est une formule ajustée sur des parties dont chess.com publie la précision. Écart moyen : environ 3,5 points. Ce n'est pas la formule de chess.com.

## Fichiers

`analysis.js` notation et explications, `engine.js` moteurs en parallèle, `store.js` parties et bilans enregistrés, `app.js` écrans. À chaque version, changer `C` dans `sw.js`.

## Licences

Code sous GPL-3.0 (voir `LICENSE`). Composants : [Stockfish.js](https://github.com/nmrugg/stockfish.js) 19.0.2 (GPL-3.0), [chessground](https://github.com/lichess-org/chessground) 10.5.0 et pièces Cburnett (GPL-3.0), [chess.js](https://github.com/jhlywa/chess.js) 1.4.0 (BSD-2-Clause), ouvertures [lichess-org/chess-openings](https://github.com/lichess-org/chess-openings) (CC0).

Projet personnel, sans lien avec Chess.com.
