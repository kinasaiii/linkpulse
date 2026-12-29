# Ce fichier gère les liens courts : création, liste et suppression.
import ipaddress
import secrets
import string
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import AwareDatetime, BaseModel, Field, HttpUrl, field_validator
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.config import settings
from app.database import get_db
from app.models import Link, User
from app.security import decode_access_token

router = APIRouter(prefix="/links", tags=["links"])

# Base62 : minuscules, majuscules et chiffres.
BASE62 = string.ascii_letters + string.digits
# Alias interdits : ces mots sont déjà des adresses de notre API.
MOTS_RESERVES = {"auth", "docs", "health", "links", "redoc"}
# Lit le jeton envoyé par l'utilisateur.
bearer = HTTPBearer(auto_error=False)


# Retrouve l'utilisateur grâce à son jeton, sinon erreur 401.
def utilisateur_connecte(
    jeton: HTTPAuthorizationCredentials | None = Depends(bearer),
    db: Session = Depends(get_db),
) -> User:
    user_id = decode_access_token(jeton.credentials) if jeton else None
    user = db.get(User, user_id) if user_id else None
    if user is None:
        raise HTTPException(401, "Connectez-vous d'abord")
    return user


# Ce qu'on envoie pour créer un lien. Seul "url" est obligatoire.
class NouveauLien(BaseModel):
    url: HttpUrl  # accepte seulement http et https
    alias: str | None = Field(default=None, pattern=r"^[A-Za-z0-9_-]{3,32}$")
    expires_at: AwareDatetime | None = None  # date d'expiration
    max_clicks: int | None = Field(default=None, gt=0, le=1_000_000_000)

    # Bloque les adresses dangereuses et les boucles.
    @field_validator("url")
    @classmethod
    def url_autorisee(cls, url: HttpUrl) -> HttpUrl:
        hote = url.host.rstrip(".").strip("[]")
        # Boucle : un lien qui pointe vers LinkPulse lui-même.
        if hote == HttpUrl(settings.base_url).host:
            raise ValueError("Boucle interdite")
        # "http://google.com@pirate.com" sert à tromper le visiteur.
        if url.username or url.password:
            raise ValueError("Adresse dangereuse")
        # Adresses de l'ordinateur ou du réseau local.
        if hote == "localhost" or hote.endswith(".localhost"):
            raise ValueError("Adresse locale interdite")
        try:
            ip = ipaddress.ip_address(hote)
        except ValueError:
            return url  # c'est un nom de domaine, pas une adresse IP
        if not ip.is_global:
            raise ValueError("Adresse locale interdite")
        return url

    # La date d'expiration doit être dans le futur.
    @field_validator("expires_at")
    @classmethod
    def date_future(cls, date: datetime | None) -> datetime | None:
        if date is not None and date <= datetime.now(timezone.utc):
            raise ValueError("La date doit être dans le futur")
        return date


# Met un lien sous la forme renvoyée à l'utilisateur.
def presenter(lien: Link) -> dict:
    return {
        "code": lien.code,
        "short_url": f"{settings.base_url.rstrip('/')}/{lien.code}",
        "target_url": lien.target_url,
        "expires_at": lien.expires_at,
        "max_clicks": lien.max_clicks,
        "click_count": lien.click_count,
    }


# POST /links : créer un lien court.
@router.post("", status_code=201)
def creer_lien(
    data: NouveauLien,
    user: User = Depends(utilisateur_connecte),
    db: Session = Depends(get_db),
):
    if data.alias and data.alias.lower() in MOTS_RESERVES:
        raise HTTPException(409, "Cet alias est réservé")
    owner_id = user.id
    # 5 essais au cas où le code aléatoire existe déjà.
    for _ in range(5):
        code = data.alias or "".join(secrets.choice(BASE62) for _ in range(6))
        lien = Link(
            owner_id=owner_id,
            code=code,
            target_url=str(data.url),
            expires_at=data.expires_at,
            max_clicks=data.max_clicks,
        )
        db.add(lien)
        try:
            db.commit()
        except IntegrityError:  # la base refuse les doublons
            db.rollback()
            if data.alias:
                raise HTTPException(409, "Cet alias est déjà pris")
            continue
        return presenter(lien)
    raise HTTPException(503, "Réessayez")


# GET /links : la liste de MES liens seulement.
@router.get("")
def mes_liens(
    user: User = Depends(utilisateur_connecte), db: Session = Depends(get_db)
):
    liens = db.scalars(
        select(Link).where(Link.owner_id == user.id).order_by(Link.id.desc())
    )
    return [presenter(lien) for lien in liens]


# DELETE /links/{code} : supprimer un de MES liens (et ses clics).
@router.delete("/{code}", status_code=204)
def supprimer_lien(
    code: str,
    user: User = Depends(utilisateur_connecte),
    db: Session = Depends(get_db),
):
    lien = db.scalar(select(Link).where(Link.code == code, Link.owner_id == user.id))
    if lien is None:
        raise HTTPException(404, "Lien introuvable")
    db.delete(lien)
    db.commit()
