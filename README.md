# PUBLIC-V2 | Un Random

Nouvelle version indépendante du site public Un Random. Ce dépôt n'altère ni GPT-PUBLIC, ni GPT-CRM, ni GPT-API, ni le site historique.

## Fonctionnalités

- Pages Accueil, Services, Portfolio, Collaborateurs, Événements et Contact.
- Contenus publics lus depuis GPT-API : prestations, profils, réalisations et événements.
- Fiches de talents avec spécialités, réseaux sociaux, audiences publiques et réalisations associées.
- Formulaires contact, devis qualifié, candidature et suggestion d'événement.
- Thèmes sombre et clair, navigation mobile, filtres et fiches détaillées.
- Métadonnées SEO dynamiques, Open Graph, Twitter Cards, JSON-LD WebSite, sitemap et politique robots preview-safe.
- Protection des erreurs réseau, timeout API, gestion du rate limit et isolation des cookies CRM.

## Stack

- React 19 + TypeScript
- Vite
- Cloudflare Pages + Wrangler

## Développement

```bash
npm install
npm run dev
npm run typecheck
npm run build
```

## Configuration

Copier `.env.example` vers `.env`.

- `VITE_API_BASE_URL` : origine publique de GPT-API. Ce n'est pas un secret.
- `VITE_SITE_URL` : domaine canonique final, uniquement lorsqu'il pointe réellement vers cette version.
- `VITE_NOINDEX` : garder `true` sur les previews et la recette.

## Intégration API

Voir [docs/API-INTEGRATION.md](docs/API-INTEGRATION.md). Le site appelle uniquement les routes publiques `/api/v1/public/*`, envoie `credentials: omit` et n'embarque aucun secret privé.

Le nouvel hôte V2 doit être autorisé explicitement dans `ALLOWED_ORIGINS` côté GPT-API de développement. La production n'est pas modifiée automatiquement.

## Déploiement

Le workflow [Deploy PUBLIC-V2 development](.github/workflows/deploy-dev.yml) est manuel. Le projet Cloudflare Pages `unrandom-public-v2-dev` et les secrets GitHub de l'environnement `development` doivent exister avant son lancement.

Voir [docs/CLOUDFLARE_PAGES.md](docs/CLOUDFLARE_PAGES.md) et [docs/SEO-RELEASE-CHECKLIST.md](docs/SEO-RELEASE-CHECKLIST.md). Aucun DNS ou site de production n'est basculé par ce dépôt.
