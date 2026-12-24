POST /api/auth/register  {email, password}                 → 201 {id, email}
POST /api/auth/login     {email, password}                 → 200 {access_token, token_type:"bearer"}
GET  /api/auth/me        (en-tête Authorization: Bearer)   → 200 {id, email}

POST /api/links          {original_url, alias?, expires_at?, max_clicks?} → 201 Link
GET  /api/links?q=&status=                                → 200 [Link]
PATCH | DELETE /api/links/{id}                             → 200 | 204
GET  /api/links/{id}/stats?days=30
   → {total_clicks, by_day:[{date,count}], by_browser:[{name,count}],
      by_os:[{name,count}], by_country:[{name,count}]}

GET  /{code}   → 302 | 404 | 410          GET /health → 200 {"status":"ok"}

Link = {id, code, short_url, original_url, status,
        click_count, max_clicks, expires_at, created_at}
status ∈ ACTIF | EXPIRE | EPUISE | DESACTIVE
Erreur : {"detail": "message"}   (pour un 422, detail est une liste)