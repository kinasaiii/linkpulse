## Les routes de l'API

| Action | Méthode & Route | Données envoyées / Paramètre | Réponse du serveur |
| :--- | :--- | :--- | :--- |
| **Créer un compte** | `POST /api/auth/register` | `{"email": "a@b.com", "password": "secret"}` | `201 Created` → `{"id": 1, "email": "a@b.com"}` |
| **Se connecter** | `POST /api/auth/login` | `{"email": "a@b.com", "password": "secret"}` | `200 OK` → `{"access_token": "...", "token_type": "bearer"}` |
| **Créer un lien** | `POST /api/links` | `{"original_url": "https://...", "alias": "promo", "expires_at": "2026-12-31T23:59:59Z", "max_clicks": 50}` *(seul `original_url` est obligatoire)* | `201 Created` → Objet `Link` |
| **Lister mes liens** | `GET /api/links` | Paramètres optionnels : `?q=recherche&status=ACTIF` | `200 OK` → Liste `[Link, Link, ...]` |
| **Modifier un lien** | `PATCH /api/links/{id}` | Champs à modifier (ex. statut, date, quota) | `200 OK` → Objet `Link` mis à jour |
| **Supprimer un lien** | `DELETE /api/links/{id}` | *(Aucune)* | `204 No Content` *(suppression réussie)* |
| **Voir les stats** | `GET /api/links/{id}/stats` | Paramètre optionnel : `?days=30` | `200 OK` → Objet `Stats` |
| **Ouvrir un lien court** | `GET /{code}` | *(Aucune)* | `302` (Redirection) • `404` (Inexistant) • `410` (Expiré/Épuisé) |
| **Vérifier le serveur** | `GET /health` | *(Aucune)* | `200 OK` → `{"status": "ok"}` |

---

## Format des données (Modèles JSON)

### L'objet `Link` (un lien court)
```json
{
  "id": 1,
  "code": "promo26",
  "short_url": "https://linkpulse-w2ih.onrender.com",
  "original_url": "https://github.com",
  "status": "ACTIF",
  "click_count": 35,
  "max_clicks": 500,
  "expires_at": "2026-12-31T23:59:59Z",
  "created_at": "2026-12-24T10:00:00Z"
}
```
* **Valeurs possibles pour `status` :**
  * `ACTIF` : Le lien fonctionne normalement.
  * `EXPIRE` : La date limite (`expires_at`) est dépassée.
  * `EPUISE` : Le nombre maximum de clics (`max_clicks`) est atteint.
  * `DESACTIVE` : Le lien a été mis en pause manuellement.

---

## Format des erreurs
En cas d'erreur (`400`, `401`, `404`, `409`, `410`), l'API renvoie toujours un message clair sous cette forme :
```json
{
  "detail": "Explication de l'erreur"
}
```
*(Exception : pour une erreur de validation `422`, `detail` est une liste d'objets indiquant quel champ est invalide).*