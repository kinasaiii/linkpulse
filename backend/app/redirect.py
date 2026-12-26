# Ce fichier contient la route publique de redirection : GET /{code}.
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import HTMLResponse, RedirectResponse
from sqlalchemy.orm import Session

from app.database import get_db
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
def rediriger(code: str, db: Session = Depends(get_db)):
    try:
        adresse = resoudre_lien(db, code)
    except LienIntrouvable:
        raise HTTPException(404, "Lien introuvable")
    except LienExpire:
        return HTMLResponse(PAGE_410, status_code=410)
    return RedirectResponse(adresse, status_code=302)