# Un Random — Public V3

Refonte du site public Un Random : portfolio éditorial sombre, accents or froid/argent, portes interactives, réseau de talents, projets et formulaire relié à l'API publique.

## Stack
- React 19 + TypeScript
- Vite 6
- CSS responsive sans framework lourd
- Lucide React

## Développement
```bash
npm install
npm run dev
```

## Build
```bash
npm run typecheck
npm run build
npm run preview
```

Le build produit `dist/`, prêt pour Cloudflare Pages. Configurer la commande de build `npm run build` et le répertoire `dist`.

## API
Par défaut, le site utilise `https://dev-api.unrandom.fr`. Pour changer la source : définir `VITE_API_BASE_URL` au moment du build. Les profils et projets sont chargés depuis les endpoints publics `/api/v1/public/collaborators` et `/api/v1/public/portfolio`. Le formulaire envoie vers `/api/v1/public/contact`.

## À vérifier avant publication
- Confirmer l'API de production dans `VITE_API_BASE_URL`.
- Ajouter la page et les informations légales validées.
- Vérifier les profils publics et leurs liens sur le site en production.
- Vérifier la réception des demandes de contact.
