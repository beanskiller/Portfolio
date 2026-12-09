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

## Contenu personnel

Le portfolio démarre avec une galerie vide pour que tu puisses choisir tes propres projets. Les rubriques Contact et Moi restent inchangées.

## Vérification

```sh
node --check dist/app.js
```

Une connexion réseau n'est pas nécessaire pour utiliser le portfolio : toutes les ressources sont locales.

## Ajouter mes projets, sans écrire de code

1. Ouvre **`atelier/index.html`** dans Chrome ou Firefox sur ton ordinateur. Depuis le serveur local, `http://127.0.0.1:4173/atelier/` ouvre aussi l’éditeur.
2. Clique sur **Nouveau projet**, renseigne tes textes et choisis tes images ou clips. Tu peux choisir la couverture, modifier l’ordre ou garder des brouillons.
3. Coche **Inclure dans l’export de la galerie** pour les projets que les visiteurs doivent voir, puis clique sur **Enregistrer le projet**.
4. Clique sur **Exporter pour le site**. Remplace **`dist/projects-data.js`** par le fichier téléchargé, en gardant exactement son nom. Dans GitHub, tu peux ouvrir le dossier `dist` puis utiliser **Add file → Upload files** pour déposer le fichier au même endroit et enregistrer le changement. Si ton hébergement ne déploie pas automatiquement depuis GitHub, redéploie ensuite le dossier `dist` comme d’habitude.
5. Pour vérifier le résultat, ouvre le site puis **Travaux → Tous les projets**. Les brouillons ne sont jamais exportés vers le site.

Conserve régulièrement un fichier **Sauvegarder en JSON** : il contient textes, brouillons et médias, et peut être restauré via **Importer un JSON**. Ne le mets pas dans le dépôt public. L’éditeur utilise le stockage du navigateur : garde le même navigateur et la même adresse (l’ouverture directe et l’adresse locale peuvent avoir des stockages distincts). L’éditeur ne fait pas partie du dossier publié `dist`. Pour les vidéos longues, renseigne un lien plutôt que d’importer le fichier.
