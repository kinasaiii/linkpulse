# LinkPulse

Raccourcisseur d’URL avec statistiques (projet GL).

## Frontend React + Vite + Tailwind CSS

L’application front-end est isolée dans `frontend/`, afin de la séparer du backend. Son interface est stylée avec les classes utilitaires Tailwind CSS.

```bash
cd frontend
npm install
npm run dev
```

Créer le build de production avec `npm run build`.

### QR codes, authentification et contrat API

Les QR codes sont générés localement dans le navigateur pour chaque lien créé. Dans la liste, le bouton **QR code** ouvre aussi le code d’un lien existant et permet de le télécharger en PNG.

Configurer `VITE_API_URL` dans `frontend/.env.local` puis redémarrer Vite. En local, utiliser `http://localhost:8000`; le déploiement Render courant est `https://linkpulse-w2ih.onrender.com`. Le fichier local n’est pas versionné.

Pour le développement local, `CORS_ORIGINS` côté backend doit autoriser les origines Vite `http://localhost:5173` et `http://127.0.0.1:5173` (les variantes `:5174` sont aussi prévues si Vite utilise ce port). Si `CORS_ORIGINS` est défini dans Render, ajoutez-y ces origines et le domaine exact du frontend, puis redéployez l’API.

Le front utilise le contrat exposé par le backend :

- `GET /health` vérifie le backend au démarrage et affiche un écran d’attente pendant son réveil.
- `POST /auth/register` et `POST /auth/login` reçoivent `{ email, password }`. Le jeton bearer est gardé dans `localStorage` puis envoyé avec les appels authentifiés.
- `GET /links` charge les liens du compte. `POST /links` reçoit `{ url, alias?, expires_at?, max_clicks? }`; le backend renvoie notamment `code`, `short_url`, `target_url` et `click_count`.
- `DELETE /links/{code}` supprime un lien du compte.
- `GET /links/{code}/stats` alimente les graphiques. Les répartitions navigateur, système et pays ont la forme `{ label, count }`.

Les statistiques du tableau de bord sont agrégées à partir des réponses statistiques de chaque lien. Les liens ne sont pas simulés ; sans compte connecté, le front invite à se connecter et n’affiche aucune fausse donnée.
