from alembic import context

from app.database import get_engine
from app.models import Base

target_metadata = Base.metadata


def run_migrations_offline() -> None:
    from app.settings import get_settings

    url = get_settings().database_url
    if not url:
        raise RuntimeError("FOUNDEX_DATABASE_URL is required for migrations")
    context.configure(url=url, target_metadata=target_metadata, literal_binds=True)
    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    supplied = context.config.attributes.get("connection")
    if supplied is not None:
        context.configure(connection=supplied, target_metadata=target_metadata)
        with context.begin_transaction():
            context.run_migrations()
        return
    with get_engine().connect() as connection:
        context.configure(connection=connection, target_metadata=target_metadata)
        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
