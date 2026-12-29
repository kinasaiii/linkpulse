# Rapport de Sprint 1 (Semaines 1 & 2) — LinkPulse

## 1. Objectifs du Sprint 1
* Mettre en place l'architecture du dépôt GitHub, les conventions de qualité de code (Black, Ruff, ESLint, Prettier) et la pipeline CI GitHub Actions.
* Concevoir les 6 diagrammes UML et valider le contrat d'API REST entre le Frontend et le Backend.
* Développer le cœur du MVP : base de données PostgreSQL, authentification JWT sécurisée, création de liens courts Base62, règles d'expiration/quota et redirection `HTTP 302` / `410`.

## 2. Répartition des Tâches Accomplies
* **Membre Backend :** Configuration PostgreSQL et modèles ORM (`User`, `Link`, `Click`), implémentation de l'authentification JWT + hachage `bcrypt`, contrôle d'accès RBAC/Ownership, génération Base62 anti-collision et endpoints CRUD + redirection `GET /{code}`.
* **Membre Frontend :** Création de l'architecture React + Vite + Tailwind, pages d'inscription/connexion avec gestion du token JWT, et tableau de bord de création et gestion des liens courts.
* **Membre Chef de Projet :** Initialisation du dépôt GitHub et du tableau Kanban public, configuration des outils de linting/formatage et de GitHub Actions, rédaction des 6 diagrammes UML (`docs/UML.md`), création du script `seed.py` et des tests `pytest`.

## 3. Obstacles Rencontrés
* **Protection de la branche `main` et pipeline CI :** Les premiers pushs directs vers `main` ont été bloqués par les règles de protection, et les premières exécutions de la CI ont échoué tant que les fichiers de dépendances (`requirements.txt` / `package-lock.json`) n'étaient pas encore fusionnés sur `main`.
* **Synchronisation des formats JSON et CORS :** Des écarts initiaux entre les noms de champs attendus par le Frontend et renvoyés par le Backend ainsi que la configuration CORS entre `localhost:5173` et `localhost:8000` ont ralenti l'intégration initiale.

## 4. Changement de Cap et Leçons Apprises
* **Adoption d'un Contrat d'API figé (`docs/API_CONTRACT.md`) :** Nous avons formalisé les routes, statuts et formats d'erreur dès la fin de la semaine 1, ce qui a permis au Frontend et au Backend d'avancer en parallèle sans conflit.
* **Flux Pull Request systématique :** Chaque fonctionnalité passe désormais par une branche dédiée (`feat/...`) et une Pull Request relue par un coéquipier avant fusion dans `main`, garantissant une pipeline CI toujours verte.