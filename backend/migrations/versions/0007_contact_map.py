"""Office location for the OpenStreetMap map on the Contact page.

Revision ID: 0007_contact_map
Revises: 0006_sponsors
"""
import sqlalchemy as sa
from alembic import op

revision = "0007_contact_map"
down_revision = "0006_sponsors"
branch_labels = None
depends_on = None


def upgrade():
    op.add_column("footer_settings", sa.Column("map_lat", sa.Float(), nullable=True))
    op.add_column("footer_settings", sa.Column("map_lng", sa.Float(), nullable=True))
    op.add_column("footer_settings", sa.Column("map_zoom", sa.Integer(), nullable=False, server_default="16"))
    op.create_check_constraint(
        op.f("ck_footer_settings_map_location_valid"),
        "footer_settings",
        "(map_lat IS NULL AND map_lng IS NULL) OR (map_lat BETWEEN -90 AND 90 AND map_lng BETWEEN -180 AND 180)",
    )
    op.create_check_constraint(
        op.f("ck_footer_settings_map_zoom_valid"), "footer_settings", "map_zoom BETWEEN 3 AND 19"
    )


def downgrade():
    op.drop_constraint(op.f("ck_footer_settings_map_zoom_valid"), "footer_settings", type_="check")
    op.drop_constraint(op.f("ck_footer_settings_map_location_valid"), "footer_settings", type_="check")
    for name in ("map_zoom", "map_lng", "map_lat"):
        op.drop_column("footer_settings", name)
