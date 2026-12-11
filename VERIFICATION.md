# Vérifications

Effectuées sur la version livrée :

- Syntaxe JavaScript vérifiée avec Node.js.
- Serveur local : réponse HTTP 200 pour l'accueil.
- Vérification visuelle du bureau et de Photoshop dans le navigateur.
- Ouverture de Photoshop depuis son icône ; fermeture ; réduction puis restauration ; changement de taille.
- Masquage du calque : le plan de travail disparaît et l'état du bouton passe à « Afficher le calque ». Réaffichage : le plan de travail revient.
- Menu Wi-Fi ouvert depuis Photoshop ; désactivation puis réactivation du Wi-Fi simulé ; fermeture du menu.
- Recherche « photo » : seul Photoshop est proposé.
- Échap ferme la recherche et rend le focus au bouton de recherche.
- Bureau et fenêtre Photoshop inspectés dans un cadre de 390 px de largeur, utilisant les véritables règles CSS mobiles du site.

Les vues qui ne contiennent aucun projet dans la source Figma restent vides. Le site est statique : pas de collecte de données, de service de messagerie ni de modification du véritable réseau Wi-Fi.

La publication distante n'a pas abouti : la transmission par l'entrée standard nécessaire au workflow de publication a été refusée par la politique d'approbation de l'environnement. Aucun déploiement n'a été confirmé. La version locale fonctionne indépendamment de cette publication.

## Atelier de projets

Vérifié dans Chrome : création d’une fiche, enregistrement après actualisation, import d’une image et texte alternatif, export du fichier du site, sauvegarde JSON, exclusion d’un brouillon de l’export public. Le site affiche le fichier exporté dans Travaux → Tous les projets ; son filtre par catégorie fonctionne. La fenêtre Photoshop et le bouton de visibilité du calque fonctionnent toujours. Le dépôt ne contient pas les données de test.

## Explorateur et classement des travaux

Vérifié dans Chrome : menu Travaux, sélection d’un dossier, aperçu, ouverture directe d’un projet depuis TouchDesigner et Photoshop, priorité au dossier choisi sur les outils saisis, et accès au plan de travail initial de Photoshop. Le choix du logiciel est présent dans un export créé par l’atelier ; la validation du serveur conserve ce choix et accepte les anciennes fiches. Les données de test restent hors du dépôt.

## Plans de travail par logiciel

Vérifié dans Chrome : cadre gris commun pour Photoshop et TouchDesigner, ouverture de Datamosh depuis l’icône TouchDesigner, changement de média et zoom dans un projet Photoshop, navigation entre deux projets, aperçu After Effects, état vide InDesign et retour vers Travaux. La version sans cadre Windows XP ne change ni les projets importés ni l’atelier.

## Comportement des fenêtres et lecture vidéo

Vérifié dans Chrome : vidéo de test verticale, source Blob et proportions conservées sans défilement dans le plan de travail, navigation vers un deuxième projet, réduction et restauration de ce même projet via le Dock, agrandissement et retour à la taille initiale, déplacement par la barre de titre, et réduction/restauration de Travaux. La préférence de réduction des mouvements est transmise au gestionnaire de fenêtres.
