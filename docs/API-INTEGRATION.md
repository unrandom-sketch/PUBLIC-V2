# Intégration du site public avec GPT-API

## Origine et sécurité

Le client utilise `VITE_API_BASE_URL` (par défaut `https://dev-api.unrandom.fr`) et le préfixe `/api/v1`.

Le site public ne doit appeler que les routes `/public/*`. Les appels utilisent `credentials: omit` : aucun cookie de session du CRM n'est envoyé ou lu. Aucun secret serveur ne doit être placé dans une variable `VITE_*` ou dans le bundle navigateur.

Les médias sont rendus via `GET /public/files/{encodedObjectKey}` uniquement lorsque GPT-CRM a explicitement publié le fichier. Ne jamais fabriquer une URL publique à partir d'une clé R2 privée.

## Lectures publiques

| Méthode | Route | Usage |
|---|---|---|
| GET | `/public/collaborators?limit=100` | Profils actifs avec visibilité publique |
| GET | `/public/events?limit=100` | Événements publiés |
| GET | `/public/portfolio?limit=100` | Réalisations publiées |
| GET | `/public/services?limit=100` | Prestations actives et publiées |
| GET | `/health` | État de disponibilité de l'API |

Les listes répondent avec une propriété `items`. Les champs renvoyés sont filtrés côté Worker selon les règles de publication.

## Formulaires publics

Les quatre formulaires utilisent des POST JSON et sont limités côté Worker à 10 soumissions par adresse IP et par route sur une fenêtre de 15 minutes.

### Contact

`POST /public/contact`

Champs : `name` (obligatoire, 160 caractères max), `email` (obligatoire), `phone` (facultatif, 40 caractères max), `message` (obligatoire, 5 000 caractères max).

### Demande de devis

`POST /public/quotes`

Champs utilisés : `email` (obligatoire), `name` et `phone` (facultatifs), `title` (200 caractères max), ainsi que les champs de qualification du brief. Le Worker conserve le corps reçu dans la fiche contact et la description du devis. La référence de devis est renvoyée dans la réponse.

PUBLIC-V2 transmet notamment la prestation, le budget indicatif, l'échéance, le message et les précisions complémentaires dans le brief. Ces champs sont des informations de qualification, pas un prix contractuel.

### Candidature

`POST /public/applications`

Champs : `full_name` (obligatoire), `email` (obligatoire), `category` (facultatif) et les réponses complémentaires du formulaire. Le corps est conservé dans `payload_json`.

### Suggestion d'événement

`POST /public/event-suggestions`

Champs : `event_title` (obligatoire), `email` (obligatoire), `city`, `proposed_date`, `external_url` et `message` (facultatifs).

## CORS : blocage à lever avant le premier test navigateur

GPT-API compare l'en-tête `Origin` à la liste exacte `ALLOWED_ORIGINS`. La documentation actuelle mentionne le site historique de développement `https://dev.unrandom.fr`. Le nouveau domaine PUBLIC-V2 ne sera pas autorisé automatiquement.

Avant de tester les formulaires depuis Cloudflare Pages, ajouter l'origine exacte du nouveau site (domaine Pages de prévisualisation ou domaine de développement choisi) à `ALLOWED_ORIGINS` dans l'environnement de développement de GPT-API, puis redéployer le Worker de développement. Ne pas modifier la liste de production par défaut et ne pas utiliser de joker `*`.

## Erreurs

Le frontend doit afficher un retour compréhensible pour les erreurs réseau, 400, 429 et 500. Un échec de lecture publique ne doit pas faire croire qu'un formulaire a été envoyé. Les erreurs 429 doivent inviter à réessayer plus tard.

## Tests de recette

- GET santé et les quatre GET publics.
- Contrôler que seuls les éléments publiés apparaissent.
- Envoyer un contact, un devis, une candidature et une suggestion avec des données de test.
- Vérifier chaque entrée dans GPT-CRM.
- Vérifier les notifications et les e-mails seulement si les secrets d'envoi sont configurés.
- Vérifier les fichiers publics et confirmer qu'une clé R2 privée ne passe jamais dans le site.
- Tester l'origine V2 exacte et vérifier qu'une origine non autorisée reste refusée.
