# Ce fichier décrit les tables de la base de données.
# Une classe Python = une table. Un attribut = une colonne.
# C'est le rôle de l'ORM (SQLAlchemy) : on n'écrit pas le SQL à la main.

from datetime import datetime

from sqlalchemy import CheckConstraint, DateTime, ForeignKey, Index, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

# Base est la classe mère de toutes les tables (définie dans database.py).
from app.database import Base


# Table des utilisateurs (les comptes).
class User(Base):
    __tablename__ = "users"

    # Clé primaire : identifiant unique, numéroté automatiquement.
    id: Mapped[int] = mapped_column(primary_key=True)
    # unique=True : deux comptes ne peuvent pas avoir le même email.
    email: Mapped[str] = mapped_column(String(255), unique=True)
    # On stockera le mot de passe haché, jamais le mot de passe en clair.
    password_hash: Mapped[str] = mapped_column(String(255))
    # server_default=func.now() : la base met la date de création elle-même.
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )

    # Relation : un utilisateur a plusieurs liens (user.links).
    # Si on supprime l'utilisateur, ses liens sont supprimés aussi.
    links: Mapped[list["Link"]] = relationship(
        back_populates="owner", cascade="all, delete-orphan"
    )


# Table des liens courts.
class Link(Base):
    __tablename__ = "links"
    # Règle vérifiée par la base : la limite de clics doit être positive.
    __table_args__ = (CheckConstraint("max_clicks > 0", name="ck_links_max_clicks"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    # Clé étrangère : le propriétaire du lien (table users).
    # index=True : retrouver rapidement les liens d'un utilisateur.
    owner_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), index=True
    )
    # Le code court (ex. "aB3x9"). unique=True empêche les doublons
    # et crée un index, donc la recherche du code est rapide.
    code: Mapped[str] = mapped_column(String(32), unique=True)
    # L'adresse longue vers laquelle on redirige.
    target_url: Mapped[str] = mapped_column(Text)
    # Date d'expiration. "| None" veut dire que c'est facultatif.
    expires_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    # Nombre maximal de clics, facultatif lui aussi.
    max_clicks: Mapped[int | None]
    # Compteur : permettra de vérifier la limite sans compter la table clicks.
    click_count: Mapped[int] = mapped_column(default=0, server_default="0")
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )

    # Relations : le propriétaire du lien, et la liste de ses clics.
    owner: Mapped["User"] = relationship(back_populates="links")
    clicks: Mapped[list["Click"]] = relationship(
        back_populates="link", cascade="all, delete-orphan"
    )


# Table des clics : une ligne par visite d'un lien (pour les statistiques).
class Click(Base):
    __tablename__ = "clicks"
    # Index sur (lien, date) : accélère les statistiques d'un lien dans le temps.
    __table_args__ = (Index("ix_clicks_link_id_clicked_at", "link_id", "clicked_at"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    # Clé étrangère : le lien qui a été cliqué.
    link_id: Mapped[int] = mapped_column(ForeignKey("links.id", ondelete="CASCADE"))
    clicked_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    # Informations sur le visiteur (facultatives).
    browser: Mapped[str | None] = mapped_column(String(50))
    os: Mapped[str | None] = mapped_column(String(50))
    country: Mapped[str | None] = mapped_column(String(100))

    link: Mapped["Link"] = relationship(back_populates="clicks")
