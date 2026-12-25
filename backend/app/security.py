# Ce fichier gère la sécurité : les mots de passe et les jetons de connexion (JWT).

from datetime import datetime, timedelta, timezone

import bcrypt
import jwt

from app.config import settings

# Algorithme utilisé pour signer les jetons.
ALGORITHM = "HS256"


# Transforme le mot de passe en un "hash" impossible à relire.
# gensalt() ajoute un sel aléatoire : deux mots de passe identiques
# donnent deux hash différents.
# Attention : bcrypt accepte 72 octets au maximum (à valider à l'inscription).
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()


# Vérifie à la connexion que le mot de passe correspond au hash enregistré.
def verify_password(password: str, password_hash: str) -> bool:
    if len(password.encode()) > 72:
        return False
    return bcrypt.checkpw(password.encode(), password_hash.encode())


# Crée le jeton donné à l'utilisateur après sa connexion.
# "sub" = qui est l'utilisateur ; "exp" = quand le jeton expire.
def create_access_token(user_id: int) -> str:
    expire = datetime.now(timezone.utc) + timedelta(minutes=settings.jwt_expire_minutes)
    payload = {"sub": str(user_id), "exp": expire}
    return jwt.encode(payload, settings.jwt_secret, algorithm=ALGORITHM)


# Lit un jeton reçu. Renvoie l'id de l'utilisateur,
# ou None si le jeton est faux ou expiré.
def decode_access_token(token: str) -> int | None:
    try:
        payload = jwt.decode(token, settings.jwt_secret, algorithms=[ALGORITHM])
    except jwt.InvalidTokenError:
        return None
    return int(payload["sub"])
