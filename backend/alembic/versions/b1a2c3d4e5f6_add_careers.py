"""add careers and career applications

Revision ID: b1a2c3d4e5f6
Revises: 01333c04bfbc
Create Date: 2026-12-09 10:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = 'b1a2c3d4e5f6'
down_revision: Union[str, None] = '01333c04bfbc'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        'career_openings',
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('slug', sa.String(length=255), nullable=False),
        sa.Column('department', sa.String(length=128), nullable=True),
        sa.Column('location', sa.String(length=255), nullable=True),
        sa.Column('employment_type', sa.String(length=64), nullable=False),
        sa.Column('experience_level', sa.String(length=64), nullable=True),
        sa.Column('salary_range', sa.String(length=128), nullable=True),
        sa.Column('vacancies', sa.Integer(), nullable=False),
        sa.Column('short_description', sa.Text(), nullable=True),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('responsibilities', sa.JSON(), nullable=True),
        sa.Column('requirements', sa.JSON(), nullable=True),
        sa.Column('benefits', sa.JSON(), nullable=True),
        sa.Column('cover_image', sa.String(length=512), nullable=True),
        sa.Column('application_deadline', sa.DateTime(timezone=True), nullable=True),
        sa.Column('is_featured', sa.Boolean(), nullable=False),
        sa.Column('is_published', sa.Boolean(), nullable=False),
        sa.Column('display_order', sa.Integer(), nullable=False),
        sa.Column('seo_title', sa.String(length=255), nullable=True),
        sa.Column('seo_description', sa.String(length=512), nullable=True),
        sa.Column('deleted_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('id', sa.Uuid(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('(CURRENT_TIMESTAMP)'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('(CURRENT_TIMESTAMP)'), nullable=False),
        sa.PrimaryKeyConstraint('id'),
    )
    op.create_index(op.f('ix_career_openings_slug'), 'career_openings', ['slug'], unique=True)
    op.create_index(op.f('ix_career_openings_department'), 'career_openings', ['department'], unique=False)
    op.create_index(op.f('ix_career_openings_application_deadline'), 'career_openings', ['application_deadline'], unique=False)
    op.create_index(op.f('ix_career_openings_is_featured'), 'career_openings', ['is_featured'], unique=False)
    op.create_index(op.f('ix_career_openings_is_published'), 'career_openings', ['is_published'], unique=False)

    op.create_table(
        'career_applications',
        sa.Column('career_id', sa.Uuid(), nullable=True),
        sa.Column('career_title', sa.String(length=255), nullable=True),
        sa.Column('full_name', sa.String(length=255), nullable=False),
        sa.Column('email', sa.String(length=255), nullable=False),
        sa.Column('phone', sa.String(length=64), nullable=False),
        sa.Column('current_location', sa.String(length=255), nullable=True),
        sa.Column('highest_qualification', sa.String(length=255), nullable=True),
        sa.Column('years_experience', sa.String(length=64), nullable=True),
        sa.Column('cover_letter', sa.Text(), nullable=True),
        sa.Column('resume_url', sa.String(length=512), nullable=True),
        sa.Column('portfolio_url', sa.String(length=512), nullable=True),
        sa.Column('status', sa.String(length=32), nullable=False),
        sa.Column('source', sa.String(length=64), nullable=True),
        sa.Column('admin_notes', sa.Text(), nullable=True),
        sa.Column('id', sa.Uuid(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('(CURRENT_TIMESTAMP)'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('(CURRENT_TIMESTAMP)'), nullable=False),
        sa.ForeignKeyConstraint(['career_id'], ['career_openings.id']),
        sa.PrimaryKeyConstraint('id'),
    )
    op.create_index(op.f('ix_career_applications_career_id'), 'career_applications', ['career_id'], unique=False)
    op.create_index(op.f('ix_career_applications_email'), 'career_applications', ['email'], unique=False)
    op.create_index(op.f('ix_career_applications_status'), 'career_applications', ['status'], unique=False)


def downgrade() -> None:
    op.drop_index(op.f('ix_career_applications_status'), table_name='career_applications')
    op.drop_index(op.f('ix_career_applications_email'), table_name='career_applications')
    op.drop_index(op.f('ix_career_applications_career_id'), table_name='career_applications')
    op.drop_table('career_applications')
    op.drop_index(op.f('ix_career_openings_is_published'), table_name='career_openings')
    op.drop_index(op.f('ix_career_openings_is_featured'), table_name='career_openings')
    op.drop_index(op.f('ix_career_openings_application_deadline'), table_name='career_openings')
    op.drop_index(op.f('ix_career_openings_department'), table_name='career_openings')
    op.drop_index(op.f('ix_career_openings_slug'), table_name='career_openings')
    op.drop_table('career_openings')
