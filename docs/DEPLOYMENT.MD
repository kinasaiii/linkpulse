# Guide de Déploiement — LinkPulse

Ce guide explique la procédure complète pour déployer **LinkPulse** en ligne en utilisant des services gratuits: 
* Neon pour la base de données.
* Render pour le backend.
* Vercel pour le frontend.

---

## 1. Base de Données PostgreSQL (Neon)

1. Créer un compte gratuit sur **Neon** 
2. Créer un nouveau projet nommé `linkpulse-db`.
3. Copier l'URL de connexion PostgreSQL (*Connection String*) au format :
   ```text
   postgresql+psycopg2://user:password@ep-xyz.region.aws.neon.tech/neondb?sslmode=require
   ```
4. Les tables sont créées et mises à jour automatiquement au démarrage sur Render via :
   ```bash
   alembic upgrade head && python seed.py
   ```

### Pourquoi cette commande ?
* **alembic upgrade head :** applique les migrations pour créer les tables ou mettre à jour leur structure selon les changements du projet.
* **python seed.py :** ajoute les premières données nécessaires au fonctionnement de l'application, si elles ne sont pas déjà présentes.

---

## 2. Backend API (Render — Web Service Gratuit)

* **URL déployée :** `https://linkpulse-w2ih.onrender.com`
* **Documentation Swagger :** `https://linkpulse-w2ih.onrender.com/docs`

### Étapes de configuration sur Render
1. Créer un compte sur [Render](https://render.com) et connecter le dépôt GitHub `kinasaiii/linkpulse`.
2. Cliquer sur **New +** → **Web Service** et sélectionner le dépôt.
3. Configurer les paramètres du service :
   * **Root Directory :** `backend`
   * **Runtime :** `Python 3`
   * **Build Command :** `pip install -r requirements.txt`
   * **Start Command :** `alembic upgrade head && python seed.py && uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   * **Instance Type :** `Free`
4. Ajouter les **Variables d'Environnement** dans l'onglet *Environment* :

| Variable | Valeur / Exemple | Description |
|---|---|---|
| `DATABASE_URL` | `postgresql+psycopg2://...` | URL PostgreSQL fournie par Neon |
| `JWT_SECRET` | `une_chaine_aleatoire_longue_et_securisee` | Clé secrète pour signer les tokens JWT |
| `JWT_EXPIRE_MINUTES` | `60` | Durée de validité du token en minutes |
| `CORS_ORIGINS` | `https://linkpulse-app.vercel.app` | URL publique du frontend déployé pour que le frontend communique avec le backend |
| `BASE_URL` | `https://linkpulse-w2ih.onrender.com` | URL publique du backend Render |
| `FRONTEND_URL` | `https://linkpulse-app.vercel.app` | URL publique du frontend Vercel |

5. Déployer et vérifier que `https://linkpulse-w2ih.onrender.com/health` renvoie `{"status": "ok"}`.

---

## 3. Frontend React (Vercel)

1. Créer un compte sur [Vercel](https://vercel.com) et importer le dépôt GitHub `kinasaiii/linkpulse`.
2. Configurer le projet :
   * **Root Directory :** `frontend`
   * **Framework Preset :** `Vite`
   * **Build Command :** `npm run build`
   * **Output Directory :** `dist`
3. Ajouter la **Variable d'Environnement** :

| Variable | Valeur | Description |
|---|---|---|
| `VITE_API_URL` | `https://linkpulse-w2ih.onrender.com` | Indique au frontend l'adresse du backend auquel il doit envoyer ses requêtes. |

4. Lancer le déploiement, récupérer l'URL publique générée et vérifier qu'elle est bien renseignée dans `CORS_ORIGINS` et `FRONTEND_URL` sur Render.