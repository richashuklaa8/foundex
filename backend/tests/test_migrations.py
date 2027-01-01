from alembic import command
from alembic.config import Config
from sqlalchemy import inspect

from app.database import get_engine
from app.settings import get_settings


def test_initial_migration(tmp_path, monkeypatch):
    monkeypatch.setenv("FOUNDEX_DATABASE_URL", f"sqlite+pysqlite:///{tmp_path.as_posix()}/migration.db")
    get_settings.cache_clear()
    get_engine.cache_clear()
    config = Config("alembic.ini")
    try:
        command.upgrade(config, "head")
        engine = get_engine()
        assert {"users", "workspaces", "ventures", "venture_profiles", "user_preferences"} <= set(
            inspect(engine).get_table_names()
        )
        command.check(config)
        command.downgrade(config, "base")
        engine.dispose()
        assert "ventures" not in inspect(engine).get_table_names()
        engine.dispose()
    finally:
        get_engine.cache_clear()
        get_settings.cache_clear()
