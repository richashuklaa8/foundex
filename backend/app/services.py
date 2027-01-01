"""Persistence operations for venture records.

Callers manage transaction boundaries. These functions are not HTTP endpoints.
"""

from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import User, UserPreference, Venture, VentureProfile, Workspace
from app.schemas import (
    PreferenceUpdate, ProfileUpdate, UserCreate, VentureCreate, VentureUpdate, WorkspaceCreate,
)


class RecordNotFound(LookupError):
    pass


def create_user(session: Session, data: UserCreate) -> User:
    user = User(**data.model_dump(), preference=UserPreference())
    session.add(user)
    session.flush()
    return user


def create_workspace(session: Session, owner: User, data: WorkspaceCreate) -> Workspace:
    workspace = Workspace(owner=owner, **data.model_dump())
    session.add(workspace)
    session.flush()
    return workspace


def get_workspace(session: Session, workspace_id: UUID) -> Workspace:
    workspace = session.get(Workspace, workspace_id)
    if workspace is None:
        raise RecordNotFound("Workspace not found")
    return workspace


def create_venture(session: Session, workspace: Workspace, data: VentureCreate) -> Venture:
    venture = Venture(workspace=workspace, profile=VentureProfile(), **data.model_dump())
    session.add(venture)
    session.flush()
    return venture


def list_ventures(session: Session, workspace_id: UUID) -> list[Venture]:
    return list(session.scalars(
        select(Venture).where(Venture.workspace_id == workspace_id)
        .order_by(Venture.created_at, Venture.id)
    ))


def get_venture(session: Session, venture_id: UUID) -> Venture:
    venture = session.get(Venture, venture_id)
    if venture is None:
        raise RecordNotFound("Venture not found")
    return venture


def update_venture(session: Session, venture: Venture, data: VentureUpdate) -> Venture:
    venture.name = data.name
    venture.stage = data.stage
    session.flush()
    return venture


def update_profile(session: Session, venture: Venture, data: ProfileUpdate) -> VentureProfile:
    if venture.profile is None:
        venture.profile = VentureProfile()
    for key, value in data.model_dump().items():
        setattr(venture.profile, key, value)
    session.flush()
    return venture.profile


def update_preference(session: Session, user: User, data: PreferenceUpdate) -> UserPreference:
    if user.preference is None:
        user.preference = UserPreference()
    user.preference.theme = data.theme
    session.flush()
    return user.preference
