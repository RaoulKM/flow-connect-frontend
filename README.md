# Flow Connect : application web (Vite + React)

Site public, espace employé, back-office entreprise/RH, super-admin et terminal QR, reliés à l'API Laravel.

## Lancer

1. Backend, dans `flow-connect-backend` :

```powershell
php artisan migrate
php artisan serve
```

`migrate` est obligatoire après cette mise à jour : sans la migration `widen_qr_secret_seed`, créer un QR échoue sous PostgreSQL.

2. Frontend, dans ce dossier :

```powershell
npm install
npm run dev
```

L'API est cherchée sur http://127.0.0.1:8000 ; pour une autre adresse, voir `.env.example`.

## Adresses

| Adresse | Espace |
|---|---|
| `/` | Site public, qui présente les espaces sans y mener |
| `/mobile` | Employé (code personnel) |
| `/company` | Entreprise et RH |
| `/terminal` | Écran d'entrée (jeton du terminal) |
| `/admin` | Super-admin |

## Organisation

- `src/pages` : un fichier par espace ; `company/` regroupe le back-office RH.
- `src/components` : éléments communs, dont `light.jsx` (anneau, cadran, écran de connexion), `public-motion.jsx` et `product-scene.jsx` (animations GSAP, Motion, Lenis).
- `src/lib` : API, sessions, langues, formats, menus.
- `src/styles` : `base` et `theme` (maquette), `app` (espaces), `light` (lumière et structure), `public` (site).

## Mettre en production

`npm run build` produit `dist/`. Le serveur doit renvoyer `index.html` pour toute adresse inconnue et transmettre `/api` au backend. HTTPS est nécessaire pour la caméra.

Connexion Google : mettre l'ID client OAuth dans `VITE_GOOGLE_CLIENT_ID` (le même que `GOOGLE_CLIENT_ID` du backend), puis reconstruire. Sans lui, le bouton n'apparaît pas. Le domaine du site doit figurer dans les origines JavaScript autorisées de cet ID.

Tests : `npm test`.

---

Le texte ci-dessous décrit la base de départ séparée des dossiers `web/` (Next.js) et `mobile/` (Expo). L'application ci-dessus ne l'utilise pas.

# Flow Connect — frontend V1.0 (base intégrée)

## Installation Windows (CMD)
Démarrer le backend Laravel fourni séparément. Configurer CORS pour http://localhost:3000.

```cmd
cd web
copy .env.example .env.local
npm install
npm run dev
```
Ouvrir http://localhost:3000.

```cmd
cd mobile
copy .env.example .env
npm install
npx expo install --fix
npm start
```
Modifier l'adresse IP dans mobile/.env pour un téléphone physique. Utiliser HTTPS en production.

## Périmètre
Web : connexion MFA, inscription, navigation par rôle, consultation des données, actions API JSON, fichiers, terminal QR. Mobile : identification et activation Flow, session SecureStore, caméra QR, historique, horaires, statistiques, notifications et corrections. Les autorisations finales sont contrôlées par Laravel. Le jeton web reste en mémoire et disparaît au rechargement.

## Limites
Cette base n'est pas une reproduction complète de la maquette. Les mutations web utilisent un formulaire JSON générique, les graphiques et les formulaires métier dédiés restent à développer. Traduction partielle. Pas de validation de compilation ni de test sur serveur ou téléphone dans cet environnement. Aucun paiement réel simulé. Ne pas déployer en production avant tests et revue de sécurité. Les routes webhook sont volontairement exclues du client.
