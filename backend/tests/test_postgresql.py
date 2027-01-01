"""Opt-in PostgreSQL checks using a disposable local database."""
import os
from uuid import uuid4

from alembic import command
from alembic.config import Config
import pytest
from sqlalchemy import create_engine, insert, inspect
from sqlalchemy.engine import make_url
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from sqlalchemy.schema import CreateSchema, DropSchema

from app import services
from app.models import Theme, Venture, VentureProfile, VentureStage
from app.schemas import (
    PreferenceUpdate, ProfileUpdate, UserCreate, VentureCreate, VentureRead,
    VentureUpdate, WorkspaceCreate,
)


@pytest.fixture
def pg_engine():
    raw_url = os.environ.get("FOUNDEX_TEST_DATABASE_URL")
    if not raw_url:
        pytest.skip("Set FOUNDEX_TEST_DATABASE_URL to run local PostgreSQL tests")
    url = make_url(raw_url)
    if (
        url.drivername != "postgresql+psycopg"
        or url.host not in {"localhost", "127.0.0.1", "::1"}
        or not (url.database or "").endswith("_test")
    ):
        pytest.fail("Use a local postgresql+psycopg database with a name ending in _test")

    # Each test receives its own newly created schema in the disposable database.
    schema = f"foundex_test_{uuid4().hex}"
    admin = create_engine(url)
    engine = None
    created = False
    try:
        with admin.begin() as connection:
            connection.execute(CreateSchema(schema))
        created = True
        engine = create_engine(url, connect_args={"options": f"-csearch_path={schema}"})
        yield engine
    finally:
        if engine is not None:
            engine.dispose()
        if created:
            with admin.begin() as connection:
                connection.execute(DropSchema(schema, cascade=True))
        admin.dispose()


def migration(config: Config, engine, operation: str):
    with engine.begin() as connection:
        config.attributes["connection"] = connection
        if operation == "upgrade":
            command.upgrade(config, "head")
        elif operation == "downgrade":
            command.downgrade(config, "base")
        else:
            command.check(config)


def test_postgresql_migration_matches_models(pg_engine):
    config = Config("alembic.ini")
    migration(config, pg_engine, "upgrade")
    assert {"users", "workspaces", "ventures", "venture_profiles", "user_preferences"} <= set(
        inspect(pg_engine).get_table_names()
    )
    migration(config, pg_engine, "check")
    migration(config, pg_engine, "downgrade")
    assert "ventures" not in inspect(pg_engine).get_table_names()


def test_postgresql_venture_lifecycle(pg_engine):
    migration(Config("alembic.ini"), pg_engine, "upgrade")
    with Session(pg_engine, expire_on_commit=False) as session:
        user = services.create_user(session, UserCreate(display_name="Test founder"))
        workspace = services.create_workspace(session, user, WorkspaceCreate(name="Studio"))
        second = services.create_workspace(session, user, WorkspaceCreate(name="Research"))
        venture = services.create_venture(
            session, workspace, VentureCreate(name="Project", stage=VentureStage.product)
        )
        services.create_venture(session, second, VentureCreate(name="Other", stage=VentureStage.idea))
        session.commit()
        workspace_id, venture_id, user_id = workspace.id, venture.id, user.id

    with Session(pg_engine, expire_on_commit=False) as session:
        workspace = services.get_workspace(session, workspace_id)
        venture = services.get_venture(session, venture_id)
        assert workspace.owner.id == user_id
        assert venture.workspace.id == workspace_id
        assert [item.id for item in services.list_ventures(session, workspace_id)] == [venture_id]
        services.update_venture(session, venture, VentureUpdate(name="Updated", stage=VentureStage.launch))
        services.update_profile(session, venture, ProfileUpdate(problem="A stated problem", customer="Founders"))
        services.update_preference(session, workspace.owner, PreferenceUpdate(theme=Theme.dark))
        session.commit()

    with Session(pg_engine) as session:
        venture = services.get_venture(session, venture_id)
        result = VentureRead.model_validate(venture)
        assert result.name == "Updated"
        assert result.stage == VentureStage.launch
        assert result.profile is not None and result.profile.customer == "Founders"
        assert result.created_at.tzinfo is not None
        assert venture.workspace.owner.preference.theme == Theme.dark


def test_postgresql_constraints(pg_engine):
    migration(Config("alembic.ini"), pg_engine, "upgrade")
    with Session(pg_engine, expire_on_commit=False) as session:
        user = services.create_user(session, UserCreate(display_name="Test founder"))
        workspace = services.create_workspace(session, user, WorkspaceCreate(name="Studio"))
        venture = services.create_venture(
            session, workspace, VentureCreate(name="Project", stage=VentureStage.idea)
        )
        session.commit()
        workspace_id, venture_id = workspace.id, venture.id
        with pytest.raises(IntegrityError):
            session.execute(insert(Venture.__table__).values(
                workspace_id=workspace_id, name="Invalid stage", stage="invalid"
            ))
        session.rollback()
        with pytest.raises(IntegrityError):
            session.execute(insert(VentureProfile.__table__).values(venture_id=venture_id))
        session.rollback()
