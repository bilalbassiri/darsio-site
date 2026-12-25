# darsio.ma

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

1. `assets/js/site.js` → `CONFIG.whatsapp` : 212615500196 (le même numéro que l'application, `ACHAT_WHATSAPP`).
2. Adresse e-mail : contact@darsio.ma (`CONFIG.email`, et `ACHAT_EMAIL` dans l'application). La boîte doit exister :
   Cloudflare → darsio.ma → Email → Email Routing → règle `contact@` → transfert vers une boîte personnelle.
   Aucun nom ni adresse personnelle sur le site, dans l'application ou dans les liens de téléchargement.
3. Conditions de vente et confidentialité : écrites pour un service personnel (pas de statut d'entreprise).
4. `version.json` à chaque version : `version`, `date`, `installateur`, `taille`, `sha256`, `nouveautes`.
   Empreinte : `certutil -hashfile Darsio-Setup-1.0.exe SHA256` (PowerShell : `Get-FileHash`).

## Mise en ligne (Cloudflare Pages, relié à GitHub)

Le site est en ligne sur **https://darsio.ma**, publié depuis le dépôt `darsio-site` (GitHub) :
chaque `git push` sur `main` met le site à jour (pas de commande de construction).

1. L'installateur (≈ 170 Mo) dépasse la limite de 25 Mo par fichier de Pages : il est sur **Cloudflare R2**,
   à l'adresse `https://telecharger.darsio.ma/Darsio-Setup-<version>.exe` (voir « Téléchargement (R2) » plus bas).
   Tant que `installateur` est vide dans `version.json`, la page Télécharger affiche « bientôt » (pas de lien mort).
2. Domaine : Pages → Custom domains → `darsio.ma` (et `www.darsio.ma`, redirigé vers `darsio.ma`).
   1.0 est la première version publiée : elle lit `https://darsio.ma/version.json`. Le projet Pages garde
   l'adresse `darsio.pages.dev` ; elle n'est plus utilisée par l'application.
3. Web Analytics → activer pour darsio.ma (sans cookie : pas de bandeau à afficher).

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

## Téléchargement (R2)

Gratuit jusqu'à 10 Go stockés, téléchargements sans frais. L'adresse ne montre que darsio.ma.

### Une fois pour toutes

1. Cloudflare → **R2 Object Storage** → activer R2 (Cloudflare demande une carte bancaire, rien n'est prélevé
   sous les limites gratuites : 10 Go, 1 million d'envois et 10 millions de lectures par mois).
2. **Create bucket** → nom `darsio-telecharger`, emplacement automatique.
3. Le compartiment → **Settings** → **Public access** → **Custom Domains** → **Connect Domain** →
   `telecharger.darsio.ma` → Cloudflare crée l'enregistrement DNS (quelques minutes). Ne pas activer l'adresse
   `r2.dev` : elle est lente et limitée.
4. Sur le PC de construction : `npx wrangler login` (une fenêtre du navigateur demande l'accord du compte
   Cloudflare). Node.js est nécessaire (`node --version`).

### À chaque version

```
cd D:\darsio
py -3.13 outils\construire.py                  :: l'installateur dans dist\
py -3.13 outils\publier_installateur.py        :: envoi sur R2, vérification en ligne, version.json mis à jour
```

Le script envoie `Darsio-Setup-<version>.exe`, vérifie qu'il répond en ligne avec la bonne taille, puis écrit
`installateur`, `taille`, `sha256` (et `version`, `date`) dans `version.json` du site et dans le modèle
`outils/version.json`. Les `nouveautes` restent à écrire à la main. Ensuite : commit et push du site.

- Chaque version garde son propre fichier : jamais remplacé, donc mis en cache un an sans risque.
  Supprimer les anciennes versions du compartiment de temps en temps (10 Go gratuits ≈ 55 versions).
- Fichier envoyé depuis le tableau de bord (Objects → Upload, 300 Mo au plus) : relancer avec `--sans-envoi`.
- `--essai` montre ce qui serait fait, sans rien envoyer ni écrire.
