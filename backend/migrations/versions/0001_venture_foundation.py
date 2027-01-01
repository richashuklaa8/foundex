"""Create the venture foundation tables.

Revision ID: 0001_venture_foundation
Revises:
"""
from alembic import op
import sqlalchemy as sa

revision = "0001_venture_foundation"
down_revision = None
branch_labels = None
depends_on = None


def record_columns():
    return [
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    ]


def upgrade():
    op.create_table("users", *record_columns(), sa.Column("display_name", sa.String(120), nullable=False))
    op.create_table(
        "workspaces", *record_columns(),
        sa.Column("owner_id", sa.Uuid(), sa.ForeignKey("users.id"), nullable=False),
        sa.Column("name", sa.String(120), nullable=False),
    )
    op.create_index("ix_workspaces_owner_id", "workspaces", ["owner_id"])
    op.create_table(
        "ventures", *record_columns(),
        sa.Column("workspace_id", sa.Uuid(), sa.ForeignKey("workspaces.id"), nullable=False),
        sa.Column("name", sa.String(120), nullable=False),
        sa.Column("stage", sa.String(10), nullable=False),
        sa.CheckConstraint(
            "stage IN ('idea', 'validation', 'product', 'launch', 'operations', 'growth')",
            name="venture_stage",
        ),
    )
    op.create_index("ix_ventures_workspace_id", "ventures", ["workspace_id"])
    op.create_table(
        "venture_profiles", *record_columns(),
        sa.Column("venture_id", sa.Uuid(), sa.ForeignKey("ventures.id"), nullable=False, unique=True),
        sa.Column("problem", sa.Text()), sa.Column("customer", sa.Text()),
        sa.Column("product", sa.Text()), sa.Column("situation", sa.Text()),
    )
    op.create_table(
        "user_preferences", *record_columns(),
        sa.Column("user_id", sa.Uuid(), sa.ForeignKey("users.id"), nullable=False, unique=True),
        sa.Column("theme", sa.String(6), nullable=False),
        sa.CheckConstraint("theme IN ('system', 'dark', 'light')", name="preference_theme"),
    )


def downgrade():
    op.drop_table("user_preferences")
    op.drop_table("venture_profiles")
    op.drop_index("ix_ventures_workspace_id", table_name="ventures")
    op.drop_table("ventures")
    op.drop_index("ix_workspaces_owner_id", table_name="workspaces")
    op.drop_table("workspaces")
    op.drop_table("users")
