# Déploiement Cloudflare Pages — PUBLIC-V2

## Projet de développement

- Nom Cloudflare Pages attendu : `unrandom-public-v2-dev`
- Build : `npm run build`
- Répertoire de sortie : `dist`
- Workflow : `.github/workflows/deploy-dev.yml` (déclenchement manuel uniquement)
- API : `https://dev-api.unrandom.fr`

Le projet Pages doit être créé dans le tableau de bord Cloudflare avant d'exécuter le workflow. Ce dépôt ne crée pas de ressource Cloudflare et ne modifie aucun domaine DNS.

## GitHub Actions

Créer un environnement GitHub nommé `development` et y configurer les secrets :

- `CLOUDFLARE_API_TOKEN` : jeton avec les droits nécessaires pour déployer le projet Pages.
- `CLOUDFLARE_ACCOUNT_ID` : identifiant du compte Cloudflare.

Variables facultatives de l'environnement :

- `VITE_API_BASE_URL` : par défaut `https://dev-api.unrandom.fr`.
- `VITE_SITE_URL` : laisser vide sur les previews. Ne renseigner qu'une URL canonique réellement active.
- `VITE_NOINDEX` : laisser `true` sur les previews et l'environnement de développement.

## Connexion CORS à GPT-API

Avant de tester le site dans un navigateur, ajouter l'origine Pages exacte retournée par Cloudflare à `ALLOWED_ORIGINS` dans l'environnement de développement de GPT-API. Le domaine historique `https://dev.unrandom.fr` ne couvre pas automatiquement PUBLIC-V2.

Ne pas mettre de secret API dans une variable `VITE_*`. Le site public utilise exclusivement des routes `/public/*` avec `credentials: omit`.

## Production

Aucun workflow automatique ne bascule `unrandom.fr`, aucun DNS n'est modifié et aucun environnement de production n'est configuré par défaut.

Le domaine et la variable canonique de production ne doivent être configurés qu'après validation du contenu, des formulaires, de CORS, du responsive, des mentions légales et de la recette. Le déploiement de production devra utiliser un projet Pages et des secrets séparés.
