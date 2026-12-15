"""notification_schema change

Revision ID: 212f810aa5c4
Revises: ee9933cd6819
Create Date: 2026-12-15 17:15:42.590275

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '212f810aa5c4'
down_revision: Union[str, Sequence[str], None] = 'ee9933cd6819'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.add_column(
        "notifications",
        sa.Column(
            "is_read",
            sa.Boolean(),
            nullable=False,
            server_default=sa.false(),
        ),
    )
    op.alter_column("notifications", "is_read", server_default=None)


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_column("notifications", "is_read")
