# Rapport de Sprint 2 (Semaines 3 & 4) — LinkPulse

## 1. Objectifs du Sprint 2
* Ajouter le suivi des clics en temps réel (navigateur, système d'exploitation et pays via l'API `ipwho.is`).
* Finaliser l'interface utilisateur : graphiques statistiques, génération/téléchargement de QR Code, affichage mobile (responsive) et message d'attente au démarrage du serveur.
* Écrire les tests automatisés (`pytest`), déployer l'application en ligne (Render + Vercel) et finaliser la documentation.

## 2. Répartition des Tâches Accomplies
* **Membre Backend :** Enrichissement des statistiques de clics, calcul des agrégations (par jour, navigateur, OS, pays) et optimisation des requêtes SQL.
* **Membre Frontend :** Connexion complète du tableau de bord à l'API REST, ajout des graphiques, téléchargement de QR Code, correction de l'affichage mobile et gestion du chargement initial.
* **Membre Chef de Projet :** Écriture des 5 tests unitaires et 2 tests d'intégration (`pytest`), correction des configurations CI/CD (Black, Ruff, ESLint, Prettier), déploiement en production sur Render et Vercel, et écriture de la documentation (`ADR.md`, `DEPLOYMENT.md`, `README.md`).

## 3. Obstacles Rencontrés
* **Délai de réveil du serveur gratuit Render (Cold Start) :** Après 15 minutes sans visite, la première requête met environ 30 secondes à répondre, ce qui donnait l'impression que l'application bloquait.
* **Affichage mobile et configuration CORS :** Sur téléphone, le tableau des liens débordait légèrement sur la droite après connexion, et la communication entre Vercel et Render nécessitait une mise à jour précise de `CORS_ORIGINS`.

## 4. Changement de Cap et Leçons Apprises
* **Gestion claire de l'attente (Cold Start) :** Nous avons ajouté un appel à `/health` dès l'ouverture du site pour afficher un message explicite (*« Réveil du serveur en cours... »*) le temps que Render démarre.
* **Revue systématique avant fusion :** Tester chaque branche en local (dont l'affichage mobile et les linters) avant de fusionner vers `main` nous a permis d'éviter les erreurs en production sur Vercel.