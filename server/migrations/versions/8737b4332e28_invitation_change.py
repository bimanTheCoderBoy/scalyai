"""invitation_change

Revision ID: 8737b4332e28
Revises: 
Create Date: 2026-12-06 02:40:41.980032

"""
from typing import Sequence, Union

from alembic import op

# revision identifiers, used by Alembic.
revision: str = '8737b4332e28'
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.drop_constraint(
        op.f('uix_business_user_invite'), 'business_invites', type_='unique'
    )


def downgrade() -> None:
    """Downgrade schema."""
    op.create_unique_constraint(
        op.f('uix_business_user_invite'),
        'business_invites',
        ['business_id', 'from_user_id', 'to_user_id'],
        postgresql_nulls_not_distinct=False,
    )