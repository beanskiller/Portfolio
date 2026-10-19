# Portfolio de Gabriel Coutisson

Reproduction du fichier **Maquette sit portfolio.fig** en HTML, CSS et JavaScript natifs, sans dépendance et sans compilation.

## Lancer

Avec Node.js, depuis ce dossier :

```sh
node serve.cjs
```

Ouvrir http://127.0.0.1:4173. Le dossier `dist` peut aussi être hébergé tel quel sur un hébergement statique. `dist/index.html` fonctionne également en ouverture directe.

## Contenu

- `dist/index.html` : structure accessible du bureau et des fenêtres.
- `dist/styles.css` : apparence et adaptation mobile.
- `dist/app.js` : état du bureau, navigation et interactions.
- `dist/assets` : images d'origine extraites du fichier fourni et icônes vectorielles extraites de ses tracés.
- `figma-interactions.json` : relevé des 14 interactions actives du fichier, y compris les transitions entre variantes des mêmes écrans.

## Interactions reproduites

Survol lumineux de Photoshop ; clic pour ouvrir sa fenêtre ; fermeture pour revenir à l'accueil ; ouverture/fermeture du menu Wi-Fi depuis l'accueil et depuis Photoshop ; clic sur l'œil pour masquer le plan de travail transparent ; clic pour le réafficher.

Pour permettre l'utilisation du site hors de Figma : commandes réduire/restaurer et agrandir, fermeture par Échap, navigation clavier, recherche d'applications et menus du bureau. Le Wi-Fi est une simulation locale qui n'affecte pas l'appareil. Les autres applications montrent des espaces vides ; TouchDesigner ouvre le cadre Windows XP présent dans la maquette. Les menus Contact et Moi ont des contenus minimaux et ne comportent aucune coordonnée inventée.

## À compléter

Le fichier fourni ne contient pas encore de projets détaillés, de coordonnées de contact ni de biographie complète. Ajouter les contenus dans les fenêtres et les menus correspondants dans `dist/index.html` et `dist/app.js`.

## Vérification

```sh
node --check dist/app.js
```

Une connexion réseau n'est pas nécessaire pour utiliser le portfolio : toutes les ressources sont locales.
