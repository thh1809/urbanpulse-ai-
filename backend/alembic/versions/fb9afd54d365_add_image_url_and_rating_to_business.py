"""add image_url and rating to business

Revision ID: fb9afd54d365
Revises: a96525fbf65f
Create Date: 2026-05-14 06:30:53.056746

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = 'fb9afd54d365'
down_revision: Union[str, None] = 'a96525fbf65f'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column('businesses', sa.Column('image_url', sa.String(), nullable=True))
    op.add_column('businesses', sa.Column('rating', sa.Float(), nullable=True))

def downgrade() -> None:
    op.drop_column('businesses', 'rating')
    op.drop_column('businesses', 'image_url')
    # ### end Alembic commands ###
