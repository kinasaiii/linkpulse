# LinkPulse

Raccourcisseur d’URL avec statistiques (projet GL).

## Frontend React + Vite

L’application front-end est isolée dans `frontend/`, afin de la séparer du backend.

```bash
cd frontend
npm install
npm run dev
```

Créer le build de production avec `npm run build`.

### QR codes, authentification et contrat API

Les QR codes sont générés localement dans le navigateur pour chaque lien créé. Dans la liste, le bouton **QR code** ouvre aussi le code d’un lien existant et permet de le télécharger en PNG.

Pour connecter le front au backend, copier `frontend/.env.example` vers `frontend/.env.local`, définir `VITE_API_URL`, puis redémarrer Vite. Les requêtes respectent le contrat API officiel :

- `POST /api/auth/register` avec `{ email, password }` ; `POST /api/auth/login` avec `{ email, password }` ; après connexion, `GET /api/auth/me` avec `Authorization: Bearer <access_token>`.
- `GET /api/links?q=&status=` renvoie directement un tableau de `Link`. Le filtre actif utilise le statut `ACTIF`.
- `POST /api/links` envoie `original_url` et, si renseignés, `alias`, `expires_at` et `max_clicks`. La réponse est un objet `Link`.
- `GET /api/links/{id}/stats?days=30` alimente les statistiques détaillées.
- Le front lit les erreurs sous la forme `{ "detail": "message" }` ou une liste de détails pour les erreurs 422.

Un objet `Link` contient `id`, `code`, `short_url`, `original_url`, `status`, `click_count`, `max_clicks`, `expires_at` et `created_at`. Les statuts `ACTIF`, `EXPIRE`, `EPUISE` et `DESACTIVE` sont convertis en libellés d’interface. Les statistiques attendues contiennent `total_clicks`, `by_day`, `by_browser`, `by_os` et `by_country`.

Les liens et leurs statistiques s’affichent avec un squelette pendant le chargement ; si le serveur met plus de 3 secondes à répondre, un message de réveil (jusqu’à environ 30 secondes) apparaît. Les erreurs permettent de réessayer. En l’absence de `VITE_API_URL`, le dashboard utilise les données de démonstration et l’indique explicitement. Le jeton de connexion reste uniquement en mémoire dans l’application ; il n’est pas écrit dans `localStorage`.
