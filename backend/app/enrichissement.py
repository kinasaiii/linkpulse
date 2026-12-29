# Ce fichier trouve le navigateur, le système et le pays d'un visiteur.
import ipaddress

import httpx
from fastapi import Request
from sqlalchemy import update
from user_agents import parse

from app.database import get_db
from app.models import Click


# Lit le texte "User-Agent" envoyé par le navigateur.
def analyser_user_agent(texte: str | None) -> tuple[str | None, str | None]:
    if not texte:
        return None, None
    ua = parse(texte)
    return ua.browser.family[:50], ua.os.family[:50]


# Retrouve l'adresse IP du visiteur (derrière Render, elle est dans X-Forwarded-For).
def ip_visiteur(request: Request) -> str | None:
    transmise = request.headers.get("x-forwarded-for", "")
    ip = transmise.split(",")[0].strip()
    if not ip and request.client:
        ip = request.client.host
    return ip or None


# Demande le pays à ipwho.is, avec un délai court pour ne jamais bloquer.
def trouver_pays(ip: str | None) -> str | None:
    try:
        # On ignore les adresses locales (127.0.0.1, réseau privé...).
        if not ip or not ipaddress.ip_address(ip).is_global:
            return None
    except ValueError:
        return None
    try:
        reponse = httpx.get(f"https://ipwho.is/{ip}", timeout=1.5)
        donnees = reponse.json()
    except (httpx.HTTPError, ValueError):
        return None  # service lent ou en panne : on continue sans pays
    if not donnees.get("success"):
        return None
    return str(donnees.get("country") or "")[:100] or None


# Tâche lancée après la redirection : ajoute le pays au clic déjà enregistré.
def enrichir_pays_du_clic(clic_id: int, ip: str | None) -> None:
    pays = trouver_pays(ip)
    if pays is None:
        return
    generateur = get_db()
    db = next(generateur)
    try:
        db.execute(update(Click).where(Click.id == clic_id).values(country=pays))
        db.commit()
    finally:
        generateur.close()
