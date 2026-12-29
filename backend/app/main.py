# Ce fichier est le point de départ de l'application.

from fastapi import FastAPI

# On importe les routes d'inscription et de connexion (fichier auth.py).
from app.auth import router as auth_router
from app.links import router as links_router

# On importe la route de redirection (fichier redirect.py).
from app.redirect import router as redirect_router
from app.stats import router as stats_router
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings

# Création de l'application.
app = FastAPI(title="LinkPulse API")
app.include_router(links_router)
# On ajoute les routes /auth/register et /auth/login à l'application.
app.include_router(auth_router)

# configure cors
origins = [o.strip() for o in settings.cors_origins.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
) 

# Route de santé : elle permet de vérifier que le serveur fonctionne.
@app.get("/health")
def health():
    return {"status": "ok"}


app.include_router(stats_router)

# La redirection doit être ajoutée en dernier, sinon "/{code}" capturerait "/health".
app.include_router(redirect_router)
