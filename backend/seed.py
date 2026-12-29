import random
from datetime import datetime, timedelta, timezone

import bcrypt
from sqlalchemy.orm import Session

from app.database import Base, SessionLocal, engine
from app.models import Click, Link, User


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def seed_database():
    Base.metadata.create_all(bind=engine)
    db: Session = SessionLocal()

    try:
        demo_email = "demo@linkpulse.dz"
        existing_user = db.query(User).filter(User.email == demo_email).first()
        if existing_user:
            print("La base contient déjà le compte démo (demo@linkpulse.dz).")
            return

        # Créer le compte de démonstration
        user = User(
            email=demo_email,
            password_hash=hash_password("Demo1234!"),
        )
        db.add(user)
        db.commit()
        db.refresh(user)

        now = datetime.now(timezone.utc)

        # Créer 4 liens (actifs, expiré par date, épuisé par quota)
        links = [
            Link(
                owner_id=user.id,
                code="promo26",
                target_url="https://github.com",
                click_count=35,
                max_clicks=500,
                expires_at=now + timedelta(days=30),
            ),
            Link(
                owner_id=user.id,
                code="docsApi",
                target_url="https://tiangolo.com",
                click_count=12,
                max_clicks=None,
                expires_at=None,
            ),
            Link(
                owner_id=user.id,
                code="expired1",
                target_url="https://example.com",
                click_count=8,
                max_clicks=100,
                expires_at=now - timedelta(days=3),
            ),
            Link(
                owner_id=user.id,
                code="quotaMax",
                target_url="https://example.com",
                click_count=5,
                max_clicks=5,
                expires_at=now + timedelta(days=15),
            ),
        ]

        db.add_all(links)
        db.commit()
        for link in links:
            db.refresh(link)

        # Ajouter 35 clics réalistes sur les 7 derniers jours pour le lien principal
        browsers = ["Chrome", "Firefox", "Safari", "Edge"]
        operating_systems = ["Windows", "Android", "Linux", "iOS", "macOS"]
        countries = ["Algeria", "France", "Canada", "Germany", "Tunisia"]

        click_logs = [
            Click(
                link_id=links[0].id,
                clicked_at=now
                - timedelta(days=random.randint(0, 6), hours=random.randint(0, 23)),
                browser=random.choice(browsers),
                os=random.choice(operating_systems),
                country=random.choice(countries),
            )
            for _ in range(35)
        ]

        db.add_all(click_logs)
        db.commit()
        print("Seeding réussi ! Compte démo : demo@linkpulse.dz / Demo1234!")

    except Exception as e:
        db.rollback()
        print(f"Erreur pendant le seeding : {e}")
    finally:
        db.close()


if __name__ == "__main__":
    seed_database()
