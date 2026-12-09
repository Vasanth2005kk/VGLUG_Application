"""Starred flag on content, for the home page's "From our journey" carousel.

Revision ID: 0005_starred_content
Revises: 0004_imported_content
"""
import sqlalchemy as sa
from alembic import op

revision = "0005_starred_content"
down_revision = "0004_imported_content"
branch_labels = None
depends_on = None


def upgrade():
    op.add_column(
        "content_items", sa.Column("is_starred", sa.Boolean(), nullable=False, server_default=sa.false())
    )


def downgrade():
    op.drop_column("content_items", "is_starred")
