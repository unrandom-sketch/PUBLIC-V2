# SEO et validation de mise en production

## Déjà intégré dans le frontend

- Document en français, responsive viewport et thème de marque.
- Titre et description distincts selon les pages principales.
- Balises Open Graph et Twitter mises à jour lors de la navigation.
- Données structurées `WebSite` sans inventer d'adresse physique ou d'identifiants d'entreprise.
- URL canonique pilotée par `VITE_SITE_URL`.
- `VITE_NOINDEX=true` par défaut dans l'exemple d'environnement.
- Sitemap initial pour les routes publiques principales.
- Robots bloquant par défaut l'indexation des versions de prévisualisation.

## À faire avant ouverture au public

1. Confirmer le domaine final et le configurer dans Cloudflare Pages.
2. Définir `VITE_SITE_URL=https://unrandom.fr` uniquement lorsque ce domaine pointe réellement vers PUBLIC-V2.
3. Définir `VITE_NOINDEX=false` uniquement en production.
4. Remplacer le contenu de `public/robots.txt` par une politique d'indexation ouverte et conserver la ligne Sitemap.
5. Vérifier les URLs du sitemap, canonical, redirections et liens internes.
6. Ajouter les informations légales exactes : raison sociale, statut, adresse, SIRET, responsable de publication, hébergeur et coordonnées. Ne pas publier de mentions légales inventées.
7. Ajouter une vraie page de confidentialité après validation du responsable de traitement, des finalités, durées de conservation, droits, sous-traitants et éventuels traceurs.
8. Compléter les contenus SEO des pages de prestations avec les prestations réellement commercialisées, zones desservies, livrables et preuves.
9. Ajouter les textes alternatifs utiles aux médias du portfolio. Les images décoratives doivent avoir un alt vide.
10. Vérifier les Core Web Vitals sur données réelles : LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1 au 75e percentile.
11. Contrôler l'accessibilité au clavier, le contraste, le focus, les labels, les erreurs de formulaire et la préférence de réduction des animations.
12. Vérifier chaque page sur mobile, tablette et desktop.

## Médias

Priorité aux photographies originales autorisées par les clients et publiées depuis GPT-CRM/R2. Pour les visuels de remplissage, privilégier les fichiers téléchargés depuis Unsplash, vérifier la page et la licence de chaque photo, retirer les logos ou œuvres non autorisés, puis convertir localement en WebP/AVIF avec des tailles adaptées. Garder une liste interne de la source, du photographe et de la date de téléchargement. Ne pas intégrer une image à partir d'un résultat de recherche tiers sans vérifier les droits.

## Limites de validation

La compilation TypeScript et Vite ne remplace pas les essais navigateur. Le site n'est pas prêt à être basculé en production tant que CORS, les quatre POST, le contenu CRM, les médias, les mentions légales, le domaine, la politique robots et les tests mobile n'ont pas été vérifiés.
