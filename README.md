# 🔗 LinkPulse — Raccourcisseur d'URL & Statistiques

![CI Status](https://github.com/kinasaiii/linkpulse/blob/main/.github/workflows/ci.yml/badge.svg)

**LinkPulse** est une application web qui permet de transformer des liens longs en liens courts personnalisés (avec base62 ou alias), de limiter leur durée de vie (par date ou nombre de clics maximum), de télécharger des QR Codes et de suivre les statistiques de visites en direct.

---

## 👥 Équipe du Projet (GL 2026/2027)
* **Membre 1 (Chef de Projet, DevOps/CI-CD, Tests, Déploiement & Documentation) :** Ainseri Iness (`@kinasaiii`)
* **Membre 2 (Backend, Base de Données, Sécurité & Analytics) :** Taarkoubet Lynda (`@itaarkoubet-hub`)
* **Membre 3 (Frontend, UX/UI, Graphiques & Intégration API) :** Benarbia Abdallah (`@Wassimben517`)


---

## 🌐 Liens du Projet en Ligne
* **Dépôt GitHub :** <https://github.com/kinasaiii/linkpulse>
* **Site Web (Frontend) :** [https://linkpulse-dz.vercel.app](https://linkpulse-dz.vercel.app)
* **Serveur API (Backend) :** [https://linkpulse-w2ih.onrender.com](https://linkpulse-w2ih.onrender.com)
* **Documentation API (Swagger) :** [https://linkpulse-w2ih.onrender.com](https://linkpulse-w2ih.onrender.com)
* **Tableau Kanban Public :** [https://github.com/users/kinasaiii/projects/1](https://github.com/users/kinasaiii/projects/1)

---

## 🔑 Compte de Démonstration
Vous pouvez tester immédiatement l'application en ligne avec ce compte pré-rempli :
* **Email :** `demo@linkpulse.dz`
* **Mot de passe :** `Demo1234!`

*(Note : Le serveur gratuit Render se met en veille après 15 minutes d'inactivité; la première ouverture peut prendre ~30 secondes).*

---

## 🛠️ Technologies Utilisées
* **Backend :** Python, FastAPI, SQLAlchemy, Alembic, Pytest, Black, Ruff
* **Frontend :** React (Vite), Tailwind CSS, ESLint, Prettier
* **Base de Données :** PostgreSQL (Neon)
* **Hébergement & CI :** GitHub Actions, Render (API), Vercel (Site Web), Git

---

## 💻 Installation en Local

### 1. Télécharger le projet
```bash
git clone https://github.com/kinasaiii/linkpulse.git
cd linkpulse
```

### 2. Lancer le Backend
```bash
cd backend                        # Entrer dans le dossier backend
py -m venv .venv                  # Créer un environnement isolé pour Python
source .venv/Scripts/activate     # Activer cet environnement
pip install -r requirements.txt   # Installer FastAPI, SQLAlchemy, etc.
cp .env.example .env              # Créer le fichier de configuration .env
alembic upgrade head              # Créer les tables dans la base PostgreSQL
python seed.py                    # Remplir la base avec le compte démo
python -m uvicorn app.main:app --reload  # 8. Démarrer le serveur sur http://localhost:8000
```
L'API tourne sur `http://localhost:8000` (documentation sur `http://localhost:8000/docs`).

### 3. Lancer le Frontend
```bash
cd frontend                       # Entrer dans le dossier frontend
npm install                       # Installer React, Vite, Tailwind, etc.
cp .env.example .env              # Créer le fichier .env (avec VITE_API_URL)
npm run dev                       # Démarrer le site sur http://localhost:5173
```
Le site tourne sur `http://localhost:5173`.

---

## 📚 Documentation du Projet
* [Diagrammes UML](docs/UML.md)
* [Choix d'Architecture (ADR)](docs/ADR.md)
* [Guide de Déploiement](docs/DEPLOYMENT.md)
* [Bilan Sprint 1](docs/SPRINT_1.md) & [Bilan Sprint 2](docs/SPRINT_2.md)