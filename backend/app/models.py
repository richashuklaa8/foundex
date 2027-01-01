from datetime import datetime, timezone
from enum import Enum
from uuid import UUID, uuid4

from sqlalchemy import DateTime, Enum as SqlEnum, ForeignKey, String, Text, Uuid
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class Base(DeclarativeBase):
    pass


class Record:
    id: Mapped[UUID] = mapped_column(Uuid, primary_key=True, default=uuid4)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, onupdate=utc_now
    )


class VentureStage(str, Enum):
    idea = "idea"
    validation = "validation"
    product = "product"
    launch = "launch"
    operations = "operations"
    growth = "growth"


class Theme(str, Enum):
    system = "system"
    dark = "dark"
    light = "light"


def enum_type(enum: type[Enum], name: str) -> SqlEnum:
    return SqlEnum(
        enum, name=name, native_enum=False, create_constraint=True,
        values_callable=lambda members: [member.value for member in members],
    )


class User(Record, Base):
    __tablename__ = "users"

    display_name: Mapped[str] = mapped_column(String(120))
    workspaces: Mapped[list["Workspace"]] = relationship(back_populates="owner")
    preference: Mapped["UserPreference | None"] = relationship(
        back_populates="user", uselist=False, cascade="all, delete-orphan"
    )


class Workspace(Record, Base):
    __tablename__ = "workspaces"

    owner_id: Mapped[UUID] = mapped_column(ForeignKey("users.id"), index=True)
    name: Mapped[str] = mapped_column(String(120))
    owner: Mapped[User] = relationship(back_populates="workspaces")
    ventures: Mapped[list["Venture"]] = relationship(
        back_populates="workspace", cascade="all, delete-orphan"
    )


class Venture(Record, Base):
    __tablename__ = "ventures"

    workspace_id: Mapped[UUID] = mapped_column(ForeignKey("workspaces.id"), index=True)
    name: Mapped[str] = mapped_column(String(120))
    stage: Mapped[VentureStage] = mapped_column(enum_type(VentureStage, "venture_stage"))
    workspace: Mapped[Workspace] = relationship(back_populates="ventures")
    profile: Mapped["VentureProfile | None"] = relationship(
        back_populates="venture", uselist=False, cascade="all, delete-orphan"
    )


class VentureProfile(Record, Base):
    __tablename__ = "venture_profiles"

    venture_id: Mapped[UUID] = mapped_column(ForeignKey("ventures.id"), unique=True)
    problem: Mapped[str | None] = mapped_column(Text)
    customer: Mapped[str | None] = mapped_column(Text)
    product: Mapped[str | None] = mapped_column(Text)
    situation: Mapped[str | None] = mapped_column(Text)
    venture: Mapped[Venture] = relationship(back_populates="profile")


class UserPreference(Record, Base):
    __tablename__ = "user_preferences"

    user_id: Mapped[UUID] = mapped_column(ForeignKey("users.id"), unique=True)
    theme: Mapped[Theme] = mapped_column(enum_type(Theme, "preference_theme"), default=Theme.system)
    user: Mapped[User] = relationship(back_populates="preference")
