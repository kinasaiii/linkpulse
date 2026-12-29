# Ce fichier contient les statistiques d'un lien : GET /links/{code}/stats
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func, literal_column, select
from sqlalchemy.orm import Session

from app.database import get_db
from app.links import utilisateur_connecte
from app.models import Click, Link, User

router = APIRouter(prefix="/links", tags=["stats"])


# Compte les clics d'un lien, regroupés par une colonne (navigateur, système, pays).
def repartition(db: Session, lien_id: int, colonne) -> list[dict]:
    nom = func.coalesce(colonne, literal_column("'Inconnu'"))
    lignes = db.execute(
        select(nom, func.count())
        .where(Click.link_id == lien_id)
        .group_by(nom)
        .order_by(func.count().desc())
    ).all()
    return [{"label": n, "count": c} for n, c in lignes]


@router.get("/{code}/stats")
def statistiques(
    code: str,
    user: User = Depends(utilisateur_connecte),
    db: Session = Depends(get_db),
):
    # Seul le propriétaire du lien peut voir ses statistiques.
    lien = db.scalar(select(Link).where(Link.code == code, Link.owner_id == user.id))
    if lien is None:
        raise HTTPException(404, "Lien introuvable")

    # Clics par jour sur les 30 derniers jours.
    depuis = datetime.now(timezone.utc) - timedelta(days=30)
    jour = func.date(Click.clicked_at)
    par_jour = db.execute(
        select(jour, func.count())
        .where(Click.link_id == lien.id, Click.clicked_at >= depuis)
        .group_by(jour)
        .order_by(jour)
    ).all()

    return {
        "code": lien.code,
        "total_clicks": lien.click_count,
        "by_day": [{"date": str(j), "count": c} for j, c in par_jour],
        "by_browser": repartition(db, lien.id, Click.browser),
        "by_os": repartition(db, lien.id, Click.os),
        "by_country": repartition(db, lien.id, Click.country),
    }
