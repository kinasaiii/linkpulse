# Inscription et connexion des utilisateurs.
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, EmailStr, Field, field_validator
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User
from app.security import create_access_token, hash_password, verify_password

router = APIRouter(prefix="/auth", tags=["auth"])


# Les données reçues, vérifiées automatiquement.
class Identifiants(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8)

    @field_validator("password")
    @classmethod
    def limite_bcrypt(cls, value: str) -> str:
        if len(value.encode()) > 72:
            raise ValueError("Mot de passe trop long")
        return value


# Inscription : on enregistre l'email et le hash du mot de passe.
@router.post("/register", status_code=201)
def register(data: Identifiants, db: Session = Depends(get_db)):
    user = User(email=data.email.lower(), password_hash=hash_password(data.password))
    db.add(user)
    try:
        db.commit()
    except IntegrityError:  # l'email existe déjà (colonne unique)
        db.rollback()
        raise HTTPException(409, "Email déjà utilisé")
    return {"id": user.id, "email": user.email}


# Connexion : si tout est correct, on renvoie un jeton JWT.
@router.post("/login")
def login(data: Identifiants, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.email == data.email.lower()))
    if user is None or not verify_password(data.password, user.password_hash):
        raise HTTPException(401, "Email ou mot de passe incorrect")
    return {"access_token": create_access_token(user.id), "token_type": "bearer"}
