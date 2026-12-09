"""CSR sponsors shown on the home page.

Revision ID: 0006_sponsors
Revises: 0005_starred_content
"""
import sqlalchemy as sa
from alembic import op

revision = "0006_sponsors"
down_revision = "0005_starred_content"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "sponsors",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("name", sa.String(length=120), nullable=False),
        sa.Column("url", sa.String(length=500), nullable=False, server_default=""),
        sa.Column("description", sa.String(length=300), nullable=False, server_default=""),
        sa.Column("logo_media_id", sa.Integer(), nullable=True),
        sa.Column("position", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("is_visible", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.ForeignKeyConstraint(
            ["logo_media_id"], ["media.id"], name=op.f("fk_sponsors_logo_media_id_media"), ondelete="SET NULL"
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_sponsors")),
    )


def downgrade():
    op.drop_table("sponsors")
