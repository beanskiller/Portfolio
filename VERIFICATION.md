# Vérifications du bureau beanskiller

Essais dans Chrome sur ordinateur, avec des fenêtres de test et un profil isolé. Le portfolio et l’atelier ont été ouverts depuis leurs fichiers HTML. Aucun média de test ni fichier de sauvegarde personnel n’est inclus.

## Parcours vérifiés

- Accueil du dépôt avec galerie vide, accès à Contact, menu Wi-Fi et recherche de logiciel.
- Galerie alimentée par un export temporaire de l’atelier, avec 17 projets publiables, dont un sans média. Le brouillon reste dans la sauvegarde privée.
- Ouverture d’une fiche, lecture du rôle, accès au lien GitHub, fermeture du panneau et retour du focus.
- Filtres par logiciel et discipline, ouverture de la dernière carte, retour à la même carte avec conservation du défilement et des filtres.
- Passage entre la galerie et la fiche via le Dock ou la barre de titre. Déplacement jusqu’au bord de l’écran, agrandissement, réduction et restauration du zoom. Clics rapides pendant l’ouverture et la fermeture.
- Image horizontale, image carrée, changement de média et vidéo WebM verticale. Lecture vérifiée par progression du temps dans le lecteur. Mise en pause quand la galerie revient devant la vidéo.
- Navigation avec Tab, Entrée, Espace et Échap avec réduction des mouvements activée. Retour de la spirale au repos avec les animations activées.
- Import JSON, persistance après rechargement, modification, enregistrement et comparaison des données générées pour la sauvegarde et l’export avec les données attendues. Rejet d’une image dépassant 12 Mio.
- Test complémentaire avec un export synthétique d’environ 73 Mio, deux fenêtres, plusieurs changements de fiche et lecture vidéo.

## Présentation du Finder

- Bascule entre icônes et liste, sélection depuis le menu Présentation et retour à la liste sur téléphone.
- Recherche sans accents, navigation entre dossiers par les deux chevrons, effacement avec Échap et retour à tous les projets.
- Restauration d’une fiche réduite via le menu Fenêtre et ouverture des raccourcis À propos et Contact depuis le bureau.

## Écrans

| Dimensions CSS | Mode |
| --- | --- |
| 320 × 568 et 390 × 844 | Téléphone tactile simulé |
| 844 × 390 | Téléphone en paysage simulé |
| 768 × 1024 | Tablette tactile simulée |
| 1280 × 800 et 1366 × 768 | Ordinateur |

Les contrôles ont vérifié la largeur de la page et des panneaux ainsi que l’espace entre la fenêtre et le Dock. Le Dock et la rangée de médias peuvent défiler sur leur propre axe.

## Limites

Le dépôt ne fournit aucune fiche réelle. Les essais ne couvrent pas les sauvegardes personnelles, les appareils physiques, Safari, Firefox, les lecteurs d’écran ni la synchronisation avec un dossier local. Chrome a déclenché les téléchargements mais l’environnement a annulé l’enregistrement sur disque. Le contenu des deux fichiers a été vérifié avant téléchargement. Les médias restent intégrés à l’export JavaScript. Le poids du fichier complet compte donc dès l’ouverture du site.
