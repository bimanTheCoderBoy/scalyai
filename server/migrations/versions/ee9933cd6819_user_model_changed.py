"""User_model_changed

Revision ID: ee9933cd6819
Revises: bb6de4595e2e
Create Date: 2026-12-11 16:10:57.274798

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'ee9933cd6819'
down_revision: Union[str, Sequence[str], None] = 'bb6de4595e2e'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
  """Upgrade schema."""
  # Backfill legacy Clerk rows created before name/email were required.
  op.execute("UPDATE users SET name = '' WHERE name IS NULL")
  op.execute(
      "UPDATE users SET email = clerk_id || '@placeholder.scalyai.local' "
      "WHERE email IS NULL"
  )

  op.alter_column(
      "users",
      "name",
      existing_type=sa.String(length=255),
      nullable=False,
  )
  op.alter_column(
      "users",
      "email",
      existing_type=sa.String(length=255),
      nullable=False,
  )


def downgrade() -> None:
  """Downgrade schema."""
  op.alter_column(
      "users",
      "name",
      existing_type=sa.String(length=255),
      nullable=True,
  )
  op.alter_column(
      "users",
      "email",
      existing_type=sa.String(length=255),
      nullable=True,
  )