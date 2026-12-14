# Portfolio de Gabriel Coutisson

Adaptation du fichier **Maquette sit portfolio.fig** en HTML, CSS et JavaScript natifs, sans dépendance et sans compilation.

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

## Explorer le bureau

Le dossier **Projets** ouvre la galerie. On peut la filtrer par logiciel et, si plusieurs catégories sont renseignées, par discipline. **Tous** efface les filtres. Un clic sur une carte ouvre sa fiche. Les flèches Précédent et Suivant parcourent la sélection. **Projets** retrouve la carte de départ et sa position dans la liste.

Sur ordinateur, le menu **Présentation** et les deux boutons de la barre d’outils permettent de passer des icônes à la liste. Les chevrons parcourent les dossiers déjà consultés. Sur grand écran, la recherche porte sur les titres, les logiciels, les outils, les années et les catégories. Échap efface une recherche en cours.

Le menu **Fenêtre** permet de retrouver une fiche ou d’afficher le bureau. Dans le Dock, le Finder reprend la galerie avec ses filtres et le dossier bleu à droite du séparateur affiche tous les projets. Les icônes des logiciels donnent accès à leurs projets. Le Dock marque les fenêtres ouvertes par un point et la fenêtre active par un trait. La galerie et une fiche peuvent rester ouvertes ensemble. Sur téléphone, le Dock permet de passer de l’une à l’autre. S’il contient beaucoup de logiciels, on peut le faire défiler latéralement.

**Contact** ouvre le profil public [@beanskiller](https://github.com/beanskiller) via un lien. Le menu Wi-Fi reste une simulation locale.

## Contenu personnel

La galerie du dépôt est vide. Dans l’atelier, utilise le début de la description pour situer le projet et le champ **Mon rôle** pour préciser ta contribution. Les champs absents sont ignorés. Le premier média ouvre la fiche. Pour une vidéo, une image jointe peut servir de vignette. À défaut, le navigateur tente de lire la première image du clip.

## Vérification

```sh
node --check dist/app.js
```

Le bureau et l’atelier fonctionnent hors ligne. Les liens externes nécessitent une connexion.

## Ajouter mes projets, sans écrire de code

1. Ouvre **`atelier/index.html`** dans Chrome ou Firefox sur ton ordinateur. Depuis le serveur local, `http://127.0.0.1:4173/atelier/` ouvre aussi l’éditeur.
2. Clique sur **Nouveau projet**, renseigne tes textes et choisis tes images ou clips. Choisis le **Dossier du logiciel** pour décider où la fiche apparaît. En mode automatique, le site repère le logiciel dans les outils renseignés. Tu peux aussi choisir la couverture, modifier l’ordre ou garder des brouillons.
3. Coche **Inclure dans l’export de la galerie** pour les projets que les visiteurs doivent voir, puis clique sur **Enregistrer le projet**.
4. Si tu n’utilises pas la liaison locale décrite ci-dessous, clique sur **Télécharger l’export**. Remplace **`dist/projects-data.js`** par le fichier téléchargé, en gardant exactement son nom. Si l’export ne dépasse pas 25 Mio, tu peux le déposer dans `dist` sur le site GitHub via **Add file → Upload files**. Au-delà, clone le dépôt avec GitHub Desktop, remplace le fichier dans `dist`, puis utilise **Commit** et **Push origin**. Une vidéo de 50 Mo donne un export d’environ 67 Mo, plus les autres médias. Si ton hébergement ne déploie pas automatiquement depuis GitHub, redéploie ensuite le dossier `dist` comme d’habitude.
5. Pour vérifier le résultat, ouvre le site puis **Projets**, ou clique directement sur l’icône du logiciel sur le bureau. Les brouillons ne sont jamais exportés vers le site.

Conserve régulièrement un fichier **Sauvegarder en JSON** : il contient textes, brouillons et médias, et peut être restauré via **Importer un JSON**. Ne le mets pas dans le dépôt public. L’éditeur utilise le stockage du navigateur : garde le même navigateur et la même adresse (l’ouverture directe et l’adresse locale peuvent avoir des stockages distincts). L’éditeur ne fait pas partie du dossier publié `dist`. Pour les vidéos longues, renseigne un lien plutôt que d’importer le fichier.

Limites de l’atelier : 50 Mo par vidéo (MP4 ou WebM), 12 Mo par image et 65 Mo de médias au total, brouillons compris. Les limites sont calculées en Mio (1 048 576 octets). Garde les vidéos longues en lien pour alléger le chargement de la galerie.

### Mettre la galerie locale à jour automatiquement

- Sur ordinateur, lance `node serve.cjs`, puis ouvre `http://127.0.0.1:4173/atelier/` dans Safari, Chrome ou Edge. Si tu utilisais déjà l’éditeur dans un autre navigateur ou en ouverture directe, fais **Sauvegarder en JSON** dans l’ancien éditeur, puis **Importer un JSON** dans le nouveau pour retrouver tes fiches.
- Clique sur **Activer la synchronisation locale** : l’atelier utilise le dossier `dist` à côté de `serve.cjs`. Dans Chrome ou Edge en ouverture directe, tu peux aussi choisir ce dossier avec **Relier le dossier du site**. Clique sur **Synchroniser maintenant** pour les projets déjà enregistrés. Ensuite, chaque enregistrement, réorganisation, suppression ou import met la galerie locale à jour. Recharge **Projets** pour voir le résultat.
- Si tu changes de dossier ou si Chrome redemande une permission, utilise **Relier / réautoriser le dossier**. **Délier le dossier** coupe la synchronisation sans supprimer de fichier. **Télécharger l’export** fonctionne toujours sans liaison.
- Cette liaison écrit seulement `dist/projects-data.js` sur ton ordinateur. Elle ne modifie ni GitHub ni le site en ligne : pour publier, envoie le changement avec GitHub Desktop, puis laisse ton hébergement déployer la branche prévue.

### Naviguer comme sur un Mac

Les fenêtres s’ouvrent depuis les icônes du bureau ou du Dock. Le bouton rouge ferme la fenêtre, le jaune la range dans le Dock sans perdre le projet, et le vert l’agrandit dans la page. Un double-clic dans la barre de titre agrandit ou restaure aussi la fenêtre. Sur ordinateur, glisse la barre de titre pour déplacer une fenêtre. Les animations respectent la préférence de réduction des mouvements du navigateur.

Dans un plan de travail, les médias sont cadrés sans recadrage forcé. Une image peut aussi être affichée à sa taille réelle. La lecture d’une vidéo reste contrôlée par le visiteur.
