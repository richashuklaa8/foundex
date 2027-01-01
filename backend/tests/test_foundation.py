from fastapi.testclient import TestClient
from pydantic import ValidationError
import pytest

from app.api import health
from app.main import create_app
from app.models import Theme, VentureStage
from app import services
from app.schemas import (
    PreferenceUpdate, ProfileUpdate, UserCreate, VentureCreate, VentureRead,
    VentureUpdate, WorkspaceCreate,
)


def test_health_and_readiness(engine, monkeypatch):
    client = TestClient(create_app())
    assert client.get("/api/v1/health").json() == {"status": "ok"}
    monkeypatch.setattr(health, "get_engine", lambda: engine)
    assert client.get("/api/v1/health/ready").json() == {"status": "ready"}


def test_readiness_without_database(monkeypatch):
    def unavailable():
        raise health.DatabaseNotConfigured()

    monkeypatch.setattr(health, "get_engine", unavailable)
    response = TestClient(create_app()).get("/api/v1/health/ready")
    assert response.status_code == 503
    assert response.json()["detail"] == "Database unavailable"


def test_validation():
    assert WorkspaceCreate(name="  Studio  ").name == "Studio"
    for value in ("", "   ", "x" * 121):
        with pytest.raises(ValidationError):
            WorkspaceCreate(name=value)
    with pytest.raises(ValidationError):
        VentureCreate(name="Example", stage="unknown")
    with pytest.raises(ValidationError):
        ProfileUpdate(problem="x" * 10001)
    with pytest.raises(ValidationError):
        WorkspaceCreate(name="Studio", owner_id="unexpected")


def test_venture_lifecycle(session):
    user = services.create_user(session, UserCreate(display_name="Test founder"))
    workspace = services.create_workspace(session, user, WorkspaceCreate(name="Studio"))
    other = services.create_workspace(session, user, WorkspaceCreate(name="Research"))
    venture = services.create_venture(
        session, workspace, VentureCreate(name="Project", stage=VentureStage.product)
    )
    services.create_venture(session, other, VentureCreate(name="Other", stage=VentureStage.idea))
    session.commit()
    assert services.get_workspace(session, workspace.id).name == "Studio"
    assert [item.id for item in services.list_ventures(session, workspace.id)] == [venture.id]
    services.update_venture(session, venture, VentureUpdate(name="Updated", stage=VentureStage.launch))
    services.update_profile(session, venture, ProfileUpdate(problem="A stated problem"))
    services.update_preference(session, user, PreferenceUpdate(theme=Theme.dark))
    session.commit()
    session.expire_all()
    result = VentureRead.model_validate(services.get_venture(session, venture.id))
    assert result.name == "Updated"
    assert result.stage == VentureStage.launch
    assert result.profile.problem == "A stated problem"
    assert user.preference.theme == Theme.dark


def test_missing_records(session):
    from uuid import uuid4

    with pytest.raises(services.RecordNotFound):
        services.get_workspace(session, uuid4())
    with pytest.raises(services.RecordNotFound):
        services.get_venture(session, uuid4())
