# PUBLIC-V2 | Un Random

Nouvelle version du site public Un Random.

## Objectifs
- Présenter l'agence et ses pôles de production.
- Convertir les visites en demandes de devis qualifiées.
- Publier les prestations, collaborateurs, réalisations et événements depuis GPT-API.
- Préserver l'isolation du site public vis-à-vis des sessions et données privées de GPT-CRM.

## Stack
- React 19
- TypeScript
- Vite
- Cloudflare Pages

## Développement
```bash
npm install
npm run dev
npm run typecheck
npm run build
```

## Configuration
Créer un fichier `.env` à partir de `.env.example`.

`VITE_API_BASE_URL` est une URL publique, jamais un secret. Par défaut : `https://dev-api.unrandom.fr`.

## Contrat API
Le site utilise exclusivement les routes publiques documentées dans `docs/API-INTEGRATION.md`.
Aucune route privée du CRM, aucun cookie d'authentification, aucune clé API secrète ne doivent être exposés dans le navigateur.

## Déploiement
Le déploiement Cloudflare Pages est configuré séparément du site historique. Aucun domaine de production ne doit être basculé avant validation explicite.
