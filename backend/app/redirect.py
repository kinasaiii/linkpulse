# Ce fichier contient la route publique de redirection : GET /{code}.
from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Request
from fastapi.responses import HTMLResponse, RedirectResponse
from sqlalchemy.orm import Session

from app.database import get_db
from app.enrichissement import (
    analyser_user_agent,
    enrichir_pays_du_clic,
    ip_visiteur,
)
from app.services import LienExpire, LienIntrouvable, resoudre_lien

router = APIRouter(tags=["redirect"])

# Page propre affichée quand le lien est expiré (erreur 410).
PAGE_410 = """<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><title>Lien expiré</title></head>
<body style="font-family:sans-serif;text-align:center;margin-top:15vh">
<h1>410</h1><h2>Ce lien n'est plus disponible</h2>
<p>Il a expiré ou a atteint son nombre maximal de clics.</p>
</body></html>"""


@router.get("/{code}")
def rediriger(
    code: str,
    request: Request,
    taches: BackgroundTasks,
    db: Session = Depends(get_db),
):
    navigateur, systeme = analyser_user_agent(request.headers.get("user-agent"))
    try:
        adresse, clic_id = resoudre_lien(db, code, navigateur, systeme)
    except LienIntrouvable:
        raise HTTPException(404, "Lien introuvable")
    except LienExpire:
        return HTMLResponse(PAGE_410, status_code=410)
    # Le pays est cherché après la redirection, sans faire attendre le visiteur.
    taches.add_task(enrichir_pays_du_clic, clic_id, ip_visiteur(request))
    return RedirectResponse(adresse, status_code=302)
