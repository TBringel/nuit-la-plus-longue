# La Nuit la plus longue

Le site d'une murder party : un observatoire des Alpes, le 21 décembre 1928. Site statique (HTML, CSS, JavaScript), sans serveur ni installation.

**Ce dépôt ne dévoile rien.** Les textes du MJ sont chiffrés dans `js/mj.chiffre.js` et ne s'ouvrent qu'avec son mot de passe, qui ne doit jamais être écrit ici.

## Les deux pages

| Page | Pour qui | Contenu |
|---|---|---|
| `index.html` | Tout le monde, sur la télé | La maquette de l'Observatoire, dont les pièces s'éclairent d'acte en acte, l'horloge du jeu, les lieux fouillés, les personnages, les preuves posées sur la table, les règles |
| `regie.html` | Le MJ seul, sur son téléphone ou son ordinateur | Le déroulé, les textes à lire, les fouilles, les votes, les étoiles et le guide complet |

## Le soir du jeu

1. Ouvre `index.html` sur l'ordinateur relié à la télé et clique sur « Entrer dans l'Observatoire » : le son et le plein écran s'activent.
2. Clique sur « Régie », puis :
   - **avec un téléphone** : scanne le code affiché (il faut internet sur les deux appareils) ;
   - **sur le même ordinateur** : ouvre la régie dans une fenêtre, et garde-la sur ton écran pendant que l'autre page est sur la télé en mode « étendre l'affichage ».
3. Entre le mot de passe du MJ et avance étape par étape.

Après un essai, remets tout à zéro : régie, onglet « Final », « Tout remettre à zéro ».

Raccourcis de l'écran : `1` à `5` pour les onglets, `F` plein écran, `M` son, `Échap` pour fermer une annonce.

## Mise en ligne avec GitHub Pages

**Settings → Pages** → Source : `Deploy from a branch`, branche `main`, dossier `/ (root)` → **Save**. Avec un compte GitHub gratuit, le dépôt doit être public.

## Ajouter le jeu à un site Odoo

Dans l'éditeur du site, ajoute un bloc **Intégrer un code** (*Embed Code*) et colle :

```html
<iframe
  src="https://tbringel.github.io/nuit-la-plus-longue/"
  title="La Nuit la plus longue"
  allow="fullscreen; autoplay; screen-wake-lock"
  allowfullscreen
  style="width:100%;height:780px;border:0;">
</iframe>
```

## Crédits

Polices Bellefair et Jost (licence OFL). Maquette et portraits 3D réalisés avec Blender pour ce jeu. Bibliothèques [PeerJS](https://peerjs.com) et [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (licence MIT). La liaison avec le téléphone passe par le service public gratuit de PeerJS ; elle ne transporte que ce que l'écran affiche.
