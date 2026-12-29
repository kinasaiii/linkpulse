# Journal des Décisions d'Architecture (ADR) — LinkPulse

Ce document présente les principaux choix techniques faits pour l'architecture de **LinkPulse**, en tenant compte des exigences de performance, de sécurité et de déploiement.

---

## ADR 1 : Modélisation des Liens, Génération Base62 & Gestion des Expirations

### Contexte
LinkPulse doit générer des codes courts uniques (aléatoires ou alias personnalisés) et appliquer des règles strictes d'expiration (par date ou par quota maximal de clics) tout en garantissant des redirections quasi instantanées (`GET /{code}`).

### Alternatives envisagées
1. **Auto-incrément SQL converti en Base62 :** Simple, mais rend les URLs séquentielles et prévisibles (risque d'énumération par des bots).
2. **Tâche planifiée (Cron Job) pour expirer les liens :** Une tâche automatique vérifie régulièrement les liens expirés. Cependant, un lien pourrait rester actif jusqu'à la prochaine exécution.
3. **Génération aléatoire Base62 indexée + Vérification atomique à la volée (Solution choisie) :** Utilisation d'un code aléatoire de 6 caractères Base62 (`[a-zA-Z0-9]`, soit 62⁶ ≈ 56,8 milliards de combinaisons) avec contrainte `UNIQUE` et index B-Tree en base, combinée à une vérification atomique lors de chaque requête `GET /{code}`.

### Justification
* **Sécurité & Anti-collision :** Les codes aléatoires empêchent la prédiction des liens et la contrainte `UNIQUE` en base garantit l'absence de collision.
* **Cohérence stricte sans coût :** Vérifier `expires_at` et incrémenter `click_count` uniquement si `click_count < max_clicks` dans une seule opération SQL atomique garantit qu'aucun clic supplémentaire ne passe après épuisement, en renvoyant immédiatement `HTTP 410 Gone`.

---

## ADR 2 : Géolocalisation des clics et traitement en arrière-plan

### Contexte
Chaque clic sur un lien court doit enregistrer le navigateur, le système d'exploitation (via `User-Agent`) et le pays (via l'API externe gratuite `ipwho.is`), sans dégrader le temps de réponse de la redirection HTTP 302.

### Alternatives envisagées
1. **Appel HTTP synchrone vers `ipwho.is` avant la redirection :** Bloque l'utilisateur pendant 300 ms à 2 secondes (ou plus en cas de panne de l'API externe).
2. **File de messages dédiée (Celery + Redis) :** Cette solution permet de gérer les tâches en arrière-plan, mais demande une configuration supplémentaire et un autre service à héberger.
3. **FastAPI `BackgroundTasks` + Timeout court + Indexation SQL (Solution choisie) :** La redirection `HTTP 302` est renvoyée immédiatement après l'incrémentation du compteur, tandis que l'appel à `ipwho.is` (avec un timeout strict de `1.5s` et enregistré comme `"Inconnu"`) s'exécute en tâche de fond.

### Justification
* **Latence minimale & Résilience :** L'utilisateur est redirigé instantanément, et une panne ou lenteur de `ipwho.is` n'impacte jamais la disponibilité de `GET /{code}`.
* **Performance analytique :** L'ajout d'index SQL sur `links(code)`, `links(owner_id)` et `clicks(link_id, clicked_at)` permet d'exécuter les requêtes d'agrégation (`GROUP BY`) du tableau de bord en quelques millisecondes sans requêtes `N+1`.

---

## ADR 3 : Sécurité (JWT / RBAC) & Adaptation à l'Hébergement Gratuit (Cold Start)

### Contexte
L'application doit protéger les ressources privées de chaque créateur et fonctionner sur une infrastructure gratuite (Vercel + Render + Neon) soumise à une mise en veille (*Cold Start* de ~30s après 15 min d'inactivité sur Render).

### Alternatives envisagées
1. **Sessions côté serveur en mémoire :** Perdues à chaque redémarrage ou mise en veille du conteneur gratuit Render.
2. **Authentification Stateless JWT + Contrôle d'appartenance (Ownership) + Route `/health` (Solution choisie) :** Utilisation de tokens JWT signés avec durée d'expiration, hachage `bcrypt`, vérification systématique `link.owner_id == current_user.id` sur toutes les routes privées `/links`, et une route `GET /health` pour vérifier si le serveur fonctionne.

### Justification
* **Compatibilité Conteneur éphémère :** L'authentification JWT *stateless* survit aux redémarrages de Render sans dépendre de la mémoire locale du serveur.
* **Expérience utilisateur maîtrisée :** Le frontend interroge `GET /health` au chargement et affiche un indicateur d'attente explicite si le backend met plusieurs secondes à sortir de veille, évitant toute impression de blocage ou d'écran blanc.