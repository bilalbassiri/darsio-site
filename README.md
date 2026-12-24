# darsio.pages.dev

Site officiel de Darsio — phase 1 : accueil, téléchargement, tarifs, contact, pages légales.
HTML et CSS simples, sans outil de construction : chaque page se modifie directement.

## Arborescence

```
index.html                 Accueil
telecharger/index.html     Télécharger (version, taille, SHA-256 lus dans version.json)
tarifs/index.html          Tarifs et achat (?code=… pré-remplit le code du PC)
contact/index.html         WhatsApp et e-mail
confidentialite/           Confidentialité (vos données)
conditions/                Conditions de vente (prix, livraison, remboursement)
404.html                   Page introuvable
ar/…                       Les mêmes pages en arabe (de droite à gauche), produites par outils/pages_ar.py du dépôt darsio
version.json               Flux de mise à jour lu par l'application ET par la page Télécharger
assets/css/site.css        Le système de design (encre, papier, une seule ambre par écran)
assets/js/site.js          Menu, version, liens d'achat — réglages dans CONFIG en haut du fichier
assets/img/                Logo, captures (données fictives), image de partage (partage.png)
favicon.ico, assets/img/favicon-16/32.png, apple-touch-icon.png   L'icône de l'application (D blanc sur ambre), images calées sur les pixels
_headers                   En-têtes Cloudflare (sécurité, cache ; version.json jamais en cache)
robots.txt, sitemap.xml    Référencement
```

## À compléter avant la mise en ligne

1. `assets/js/site.js` → `CONFIG.whatsapp` : 212664249132 (le même numéro que l'application, `ACHAT_WHATSAPP`).
2. Adresse e-mail : bassiri.bilal@gmail.com pour l'instant (`CONFIG.email` et `ACHAT_EMAIL` dans l'application) ;
   passer à contact@darsio.com quand le domaine et la boîte existeront.
3. Conditions de vente et confidentialité : écrites pour un service personnel (pas de statut d'entreprise).
4. `version.json` à chaque version : `version`, `date`, `installateur`, `taille`, `sha256`, `nouveautes`.
   Empreinte : `certutil -hashfile Darsio-setup-1.2611.exe SHA256` (PowerShell : `Get-FileHash`).

## Mise en ligne (Cloudflare Pages, relié à GitHub)

Le site est en ligne sur **https://darsio.pages.dev**, publié depuis le dépôt `bilalbassiri/darsio-site` :
chaque `git push` sur `main` met le site à jour (pas de commande de construction).

1. L'installateur (≈ 170 Mo) dépasse la limite de 25 Mo par fichier de Pages. L'héberger ailleurs, par exemple :
   - **GitHub Releases** (gratuit, jusqu'à 2 Go par fichier) : créer une version `v1.2612` dans le dépôt et y joindre
     `Darsio-Setup-1.2612.exe` ; l'adresse ressemble à
     `https://github.com/bilalbassiri/darsio-site/releases/download/v1.2612/Darsio-Setup-1.2612.exe` ;
   - ou un compartiment **Cloudflare R2** public.
   Puis indiquer cette adresse dans `version.json` → `installateur` (avec `taille` et `sha256`).
   Tant que `installateur` est vide, le bouton de la page Télécharger renvoie vers la page Contact (pas de lien mort).
2. Domaine darsio.com (plus tard) : Pages → Custom domains → `darsio.com` ; remplacer alors `https://darsio.pages.dev`
   par `https://darsio.com` dans les pages, `sitemap.xml`, `robots.txt`, `version.json`, et dans l'application
   (`backend/mises_a_jour.py`, `backend/licence.py`, `outils/darsio.iss`).
3. Web Analytics → activer pour darsio.pages.dev (sans cookie : pas de bandeau à afficher).

## Vérifier en local

```
py -3.13 -m http.server 8765 --bind 127.0.0.1
```
puis ouvrir http://127.0.0.1:8765/ (les chemins commencent par « / » : ouvrir les fichiers directement ne suffit pas).

## Cache : à chaque changement de site.css ou site.js

`/assets/*` est gardé 30 jours par les navigateurs (`_headers`). Les pages appellent donc `site.css?v=…` et
`site.js?v=…`, avec l'empreinte du fichier. Après toute modification de l'un des deux, avant de pousser :

```
py -3.13 outils/estampille_site.py D:\darsio-site
```
(dépôt darsio ; `pages_ar.py` le fait déjà à la fin). Sans cela, un visiteur reçoit les pages nouvelles avec
l'ancienne feuille de style : champs sans style, boutons collés.

## Deux langues

- Chaque page française a sa jumelle sous `/ar/` (même chemin). Les deux se citent avec `hreflang` ; le lien « العربية » / « Français » de l'en-tête mène à la jumelle.
- Une seule feuille de style : propriétés logiques (`padding-inline-start`, `inset-inline-start`…), qui s'inversent seules en `dir="rtl"`.
  Pas de `left`/`right` nouveaux. Numéros, e-mails, codes et libellés de l'application dans une page arabe : `class="ltr"`.
- Les pages arabes viennent de `outils/pages_ar.py` (dépôt darsio) : modifier le texte là, puis `py -3.13 outils/pages_ar.py D:\darsio-site`.
- `version.json` → `nouveautes_ar` : la liste des nouveautés en arabe (la page Télécharger arabe la lit ; l'application l'ignore).
- L'écran de Darsio est en français : le dire tel quel en arabe ; seuls les documents et les messages aux familles sortent en arabe.

## Règles de communication

- Ne jamais utiliser le blason ni le logo du ministère sur le site ou dans les publicités.
- Dire « compatible avec les exports Massar », jamais « officiel » ou « approuvé ».
- Captures : uniquement des données fictives (les captures fournies utilisent des noms et des codes Massar inventés,
  codes en Z900000…, professeur « Salma Idrissi »).
