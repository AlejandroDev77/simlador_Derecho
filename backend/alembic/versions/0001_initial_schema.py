"""initial schema

Revision ID: 0001_initial
Revises: 
Create Date: 2026-11-24

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa

revision: str = '0001_initial'
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

def upgrade() -> None:
    conn = op.get_bind()
    inspector = sa.inspect(conn)
    existing_tables = set(inspector.get_table_names())

    if 'case_files' not in existing_tables:
        op.create_table(
            'case_files',
            sa.Column('id', sa.String(length=36), primary_key=True),
            sa.Column('filename', sa.String(length=255), nullable=False),
            sa.Column('file_type', sa.String(length=50), nullable=False),
            sa.Column('file_size', sa.Integer(), nullable=False),
            sa.Column('page_count', sa.Integer(), default=1),
            sa.Column('raw_text', sa.Text(), nullable=True),
            sa.Column('extracted_text_by_pages', sa.JSON(), nullable=True),
            sa.Column('analysis', sa.JSON(), nullable=True),
            sa.Column('created_at', sa.DateTime(), nullable=True)
        )

    if 'simulation_sessions' not in existing_tables:
        op.create_table(
            'simulation_sessions',
            sa.Column('id', sa.String(length=36), primary_key=True),
            sa.Column('case_file_id', sa.String(length=36), sa.ForeignKey('case_files.id', ondelete='CASCADE'), nullable=False),
            sa.Column('user_role', sa.String(length=50), nullable=False),
            sa.Column('current_stage', sa.String(length=50), default='introduccion_juez'),
            sa.Column('status', sa.String(length=50), default='en_curso'),
            sa.Column('created_at', sa.DateTime(), nullable=True),
            sa.Column('updated_at', sa.DateTime(), nullable=True)
        )
        op.create_index('idx_sessions_case_file_id', 'simulation_sessions', ['case_file_id'])
        op.create_index('idx_sessions_created_at', 'simulation_sessions', ['created_at'])

    if 'interventions' not in existing_tables:
        op.create_table(
            'interventions',
            sa.Column('id', sa.String(length=36), primary_key=True),
            sa.Column('session_id', sa.String(length=36), sa.ForeignKey('simulation_sessions.id', ondelete='CASCADE'), nullable=False),
            sa.Column('speaker_role', sa.String(length=50), nullable=False),
            sa.Column('speaker_name', sa.String(length=100), nullable=False),
            sa.Column('stage', sa.String(length=50), nullable=False),
            sa.Column('text', sa.Text(), nullable=False),
            sa.Column('is_user', sa.Boolean(), default=False),
            sa.Column('model_3d_key', sa.String(length=50), default='persona1'),
            sa.Column('options', sa.JSON(), nullable=True),
            sa.Column('created_at', sa.DateTime(), nullable=True)
        )
        op.create_index('idx_interventions_session_id', 'interventions', ['session_id'])

    if 'user_decisions' not in existing_tables:
        op.create_table(
            'user_decisions',
            sa.Column('id', sa.String(length=36), primary_key=True),
            sa.Column('session_id', sa.String(length=36), sa.ForeignKey('simulation_sessions.id', ondelete='CASCADE'), nullable=False),
            sa.Column('stage', sa.String(length=50), nullable=False),
            sa.Column('selected_option_id', sa.String(length=100), nullable=True),
            sa.Column('free_text_response', sa.Text(), nullable=True),
            sa.Column('legal_consequence', sa.Text(), nullable=True),
            sa.Column('fidelity_valid', sa.Boolean(), default=True),
            sa.Column('fidelity_notes', sa.Text(), nullable=True),
            sa.Column('created_at', sa.DateTime(), nullable=True)
        )
        op.create_index('idx_user_decisions_session_id', 'user_decisions', ['session_id'])

    if 'academic_evaluations' not in existing_tables:
        op.create_table(
            'academic_evaluations',
            sa.Column('id', sa.String(length=36), primary_key=True),
            sa.Column('session_id', sa.String(length=36), sa.ForeignKey('simulation_sessions.id', ondelete='CASCADE'), nullable=False, unique=True),
            sa.Column('academic_disclaimer', sa.Text(), nullable=False),
            sa.Column('verdict', sa.String(length=200), nullable=False),
            sa.Column('ruling_summary', sa.Text(), nullable=False),
            sa.Column('score_coherence', sa.Float(), nullable=False),
            sa.Column('score_fidelity_to_facts', sa.Float(), nullable=False),
            sa.Column('score_evidence_usage', sa.Float(), nullable=False),
            sa.Column('final_feedback', sa.Text(), nullable=False),
            sa.Column('strengths', sa.JSON(), nullable=True),
            sa.Column('areas_for_improvement', sa.JSON(), nullable=True),
            sa.Column('created_at', sa.DateTime(), nullable=True)
        )
        op.create_index('idx_evaluations_session_id', 'academic_evaluations', ['session_id'])

def downgrade() -> None:
    op.drop_table('academic_evaluations')
    op.drop_table('user_decisions')
    op.drop_table('interventions')
    op.drop_table('simulation_sessions')
    op.drop_table('case_files')
