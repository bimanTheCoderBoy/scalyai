"""notification_type_enum_update

Revision ID: bb6de4595e2e
Revises: 8737b4332e28
Create Date: 2026-12-06 02:56:31.673496

"""
from typing import Sequence, Union

from alembic import op


# revision identifiers, used by Alembic.
revision: str = 'bb6de4595e2e'
down_revision: Union[str, Sequence[str], None] = '8737b4332e28'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    # notifications.type on table notifications (SAEnum(NotificationType))
    op.execute(
        "CREATE TYPE notificationtype_new AS ENUM ("
        "'INVITATION', 'INVITATION_ACCEPTED', 'INVITATION_REJECTED', 'INVITATION_CANCELLED'"
        ")"
    )
    op.execute(
        'ALTER TABLE notifications ALTER COLUMN "type" TYPE notificationtype_new '
        'USING "type"::text::notificationtype_new'
    )
    op.execute("DROP TYPE notificationtype")
    op.execute("ALTER TYPE notificationtype_new RENAME TO notificationtype")


def downgrade() -> None:
    """Downgrade schema."""
    op.execute(
        "CREATE TYPE notificationtype_old AS ENUM ("
        "'INVITATION', 'MESSAGE', 'EVENT', 'OTHER'"
        ")"
    )
    op.execute(
        'ALTER TABLE notifications ALTER COLUMN "type" TYPE notificationtype_old '
        'USING "type"::text::notificationtype_old'
    )
    op.execute("DROP TYPE notificationtype")
    op.execute("ALTER TYPE notificationtype_old RENAME TO notificationtype")
