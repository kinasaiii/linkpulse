# Ce fichier est le point de départ de l'application.

from fastapi import FastAPI

# On importe les routes d'inscription et de connexion (fichier auth.py).
from app.auth import router as auth_router

# Création de l'application.
app = FastAPI(title="LinkPulse API")

# On ajoute les routes /auth/register et /auth/login à l'application.
app.include_router(auth_router)


# Route de santé : elle permet de vérifier que le serveur fonctionne.
@app.get("/health")
def health():
    return {"status": "ok"}
