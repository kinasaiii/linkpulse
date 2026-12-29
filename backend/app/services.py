# Ce fichier contient la logique de la redirection (couche "services").
from datetime import datetime, timezone

from sqlalchemy import or_, select, update
from sqlalchemy.orm import Session

from app.models import Click, Link


class LienIntrouvable(Exception):
    """Le code n'existe pas."""


class LienExpire(Exception):
    """Date dépassée ou quota de clics atteint."""


def resoudre_lien(
    db: Session,
    code: str,
    navigateur: str | None = None,
    systeme: str | None = None,
) -> tuple[str, int]:
    lien = db.scalar(select(Link).where(Link.code == code))
    if lien is None:
        raise LienIntrouvable

    # Expiration par date.
    # if lien.expires_at is not None and lien.expires_at <= datetime.now(timezone.utc):
    #    raise LienExpire

    # Expiration par date.
    if lien.expires_at is not None:
        exp = (
            lien.expires_at.replace(tzinfo=timezone.utc)
            if lien.expires_at.tzinfo is None
            else lien.expires_at
        )
        if exp <= datetime.now(timezone.utc):
            raise LienExpire

    adresse = lien.target_url
    lien_id = lien.id

    # Compte le clic en une seule opération, qui échoue si le quota est atteint.
    resultat = db.execute(
        update(Link)
        .where(
            Link.id == lien_id,
            or_(Link.max_clicks.is_(None), Link.click_count < Link.max_clicks),
        )
        .values(click_count=Link.click_count + 1)
    )
    if resultat.rowcount == 0:
        db.rollback()
        raise LienExpire

    # Enregistre le clic avec le navigateur et le système.
    clic = Click(link_id=lien_id, browser=navigateur, os=systeme)
    db.add(clic)
    db.commit()
    return adresse, clic.id
