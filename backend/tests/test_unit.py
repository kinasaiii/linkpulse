from datetime import datetime, timedelta, timezone

import pytest
from pydantic import ValidationError

from app.config import settings
from app.links import BASE62, NouveauLien
from app.models import Link, User
from app.security import hash_password
from app.services import LienExpire, LienIntrouvable, resoudre_lien


def test_1_base62_alphabet_et_generation():
    assert len(BASE62) == 62
    assert all(c.isalnum() for c in BASE62)


def test_2_validation_url_bloque_boucle_et_localhost():
    # Boucle vers LinkPulse lui-même interdite
    with pytest.raises(ValidationError):
        NouveauLien(url=f"{settings.base_url}/abc123")

    # Adresse locale interdite
    with pytest.raises(ValidationError):
        NouveauLien(url="http://localhost:8000/test")


def test_3_validation_date_expiration_passee_refusee():
    date_passee = datetime.now(timezone.utc) - timedelta(hours=1)
    with pytest.raises(ValidationError):
        NouveauLien(url="https://example.com", expires_at=date_passee)


def test_4_resolution_lien_expire_par_date(db_session):
    user = User(email="unit1@linkpulse.dz", password_hash=hash_password("Secret123!"))
    db_session.add(user)
    db_session.commit()

    lien_expire = Link(
        owner_id=user.id,
        code="expDate",
        target_url="https://example.com",
        expires_at=datetime.now(timezone.utc) - timedelta(minutes=5),
    )
    db_session.add(lien_expire)
    db_session.commit()

    with pytest.raises(LienExpire):
        resoudre_lien(db_session, "expDate")

    with pytest.raises(LienIntrouvable):
        resoudre_lien(db_session, "codeInexistant")


def test_5_resolution_lien_epuise_par_quota(db_session):
    user = User(email="unit2@linkpulse.dz", password_hash=hash_password("Secret123!"))
    db_session.add(user)
    db_session.commit()

    lien_quota = Link(
        owner_id=user.id,
        code="quota1",
        target_url="https://example.com",
        max_clicks=1,
        click_count=0,
    )
    db_session.add(lien_quota)
    db_session.commit()

    # 1er clic autorisé
    url, _ = resoudre_lien(db_session, "quota1", navigateur="Chrome", systeme="Windows")
    assert url == "https://example.com"

    # 2e clic bloqué car quota de 1 atteint
    with pytest.raises(LienExpire):
        resoudre_lien(db_session, "quota1")
