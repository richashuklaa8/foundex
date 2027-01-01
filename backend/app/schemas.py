from datetime import datetime
from typing import Annotated
from uuid import UUID

from pydantic import BaseModel, ConfigDict, StringConstraints

from app.models import Theme, VentureStage

Name = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=120)]
Description = Annotated[str, StringConstraints(strip_whitespace=True, max_length=10000)]


class Schema(BaseModel):
    model_config = ConfigDict(extra="forbid", from_attributes=True)


class UserCreate(Schema):
    display_name: Name


class WorkspaceCreate(Schema):
    name: Name


class RecordRead(Schema):
    id: UUID
    created_at: datetime
    updated_at: datetime


class WorkspaceRead(RecordRead):
    name: str
    owner_id: UUID


class VentureCreate(Schema):
    name: Name
    stage: VentureStage


class VentureUpdate(VentureCreate):
    pass


class ProfileUpdate(Schema):
    problem: Description | None = None
    customer: Description | None = None
    product: Description | None = None
    situation: Description | None = None


class ProfileRead(RecordRead, ProfileUpdate):
    venture_id: UUID


class VentureRead(RecordRead):
    workspace_id: UUID
    name: str
    stage: VentureStage
    profile: ProfileRead | None


class PreferenceUpdate(Schema):
    theme: Theme
