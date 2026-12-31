# Ce fichier indique à Alembic comment se connecter à la base
# et quelles tables créer.

from logging.config import fileConfig

from sqlalchemy import engine_from_config, pool

from alembic import context

# On importe les réglages, la classe Base et les modèles (les tables).
from app import models  # noqa: F401  (nécessaire pour que les tables soient connues)
from app.config import settings
from app.database import Base

# Objet de configuration d'Alembic (il lit alembic.ini).
config = context.config

# Met en place les messages affichés dans le terminal.
if config.config_file_name is not None:
    fileConfig(config.config_file_name)

# L'adresse de la base vient de .env (rien de secret n'est écrit dans le code).
config.set_main_option("sqlalchemy.url", settings.database_url.replace("%", "%%"))

# La liste des tables définies dans models.py.
target_metadata = Base.metadata


# Mode "offline" : écrit seulement le SQL, sans se connecter à la base.
def run_migrations_offline() -> None:
    context.configure(
        url=config.get_main_option("sqlalchemy.url"),
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )

    with context.begin_transaction():
        context.run_migrations()


# Mode "online" (le mode normal) : se connecte à la base et applique les changements.
def run_migrations_online() -> None:
    connectable = engine_from_config(
        config.get_section(config.config_ini_section, {}),
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )

    with connectable.connect() as connection:
        context.configure(connection=connection, target_metadata=target_metadata)

        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
