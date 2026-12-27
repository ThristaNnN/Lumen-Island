# Lumen Island

Prototype mobile-first d’un jeu cozy fantasy contemplatif, réalisé en HTML, CSS et JavaScript sans dépendance d’exécution.

## Concept

Le joueur fusionne des objets enchantés pour répondre aux demandes des esprits, restaurer une île flottante et découvrir ses souvenirs. L’expérience ne comporte ni chronomètre, ni vies, ni jauge d’énergie, ni classement.

## Prototype jouable

- Six **Lueur** à fusionner par toucher : deux Lueur créent une **Braise**, deux Braises créent une **Lanterne**.
- Une clairière qui se transforme lorsque la lanterne est utilisée.
- Un dialogue de remerciement et un souvenir débloqué par Lumi.
- Annulation des actions, réinitialisation et sauvegarde locale automatique.
- Interface tactile accessible au clavier, avec respect de `prefers-reduced-motion`.
- Manifeste PWA et service worker pour une utilisation hors ligne après la première visite.

## Lancer localement

Prérequis : Python 3 pour servir les fichiers statiques.

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Ouvrir [le prototype local](http://127.0.0.1:4173). Le service worker est actif sur `localhost` ou en HTTPS ; l’ouverture directe du fichier HTML ne permet pas le mode hors ligne.

## Vérifications

Prérequis : Node.js 20 ou supérieur.

```sh
npm test
npm run check
```

Les tests couvrent les fusions, les recettes invalides, la restauration, l’annulation, la réinitialisation, la sauvegarde corrompue et la présence des fichiers PWA.

## Structure

- `index.html` : écran unique et scène illustrée.
- `styles.css` : mise en page mobile et animations.
- `src/game.js` : logique pure et reducers testables.
- `src/app.js` : interface et interactions tactiles.
- `src/storage.js` : sauvegarde locale défensive.
- `sw.js` et `manifest.webmanifest` : installation et mode hors ligne.
- `test/` : tests Node sans dépendance.

## Limites assumées

Cette version valide une seule boucle de jeu. Elle ne contient ni compte, ni monétisation, ni contenu LiveOps. L’historique d’annulation est limité à la session courante, tandis que la progression est sauvegardée. Le prochain investissement doit dépendre des observations de joueurs réels, pas uniquement de ces tests techniques.
