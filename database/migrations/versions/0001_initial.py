"""Create audited car listings, model versions and prediction histories."""
from alembic import op
import sqlalchemy as sa

revision = '0001'
down_revision = None
branch_labels = None
depends_on = None


def upgrade():
    op.create_table('car_listings',
        sa.Column('id', sa.Integer(), primary_key=True),
        sa.Column('source_record_hash', sa.String(64), nullable=False, unique=True),
        sa.Column('brand', sa.String(80), nullable=False),
        sa.Column('model', sa.String(160), nullable=False),
        sa.Column('production_year', sa.Integer(), nullable=False),
        sa.Column('mileage', sa.Integer(), nullable=False),
        sa.Column('transmission', sa.String(40), nullable=False),
        sa.Column('location', sa.String(100), nullable=False),
        sa.Column('price', sa.Numeric(18, 2), nullable=False),
        sa.Column('source_data', sa.JSON(), nullable=False),
        sa.Column('created_at', sa.DateTime(), server_default=sa.func.now(), nullable=False),
        sa.CheckConstraint('price > 0', name='ck_car_price_positive'),
        sa.CheckConstraint('mileage >= 0', name='ck_car_mileage_nonnegative'),
        mysql_engine='InnoDB', mysql_charset='utf8mb4')
    for column in ['brand', 'model', 'production_year', 'mileage', 'transmission', 'location', 'price']:
        op.create_index(f'ix_car_listings_{column}', 'car_listings', [column])
    op.create_table('model_versions',
        sa.Column('id', sa.Integer(), primary_key=True),
        sa.Column('model_name', sa.String(80), nullable=False),
        sa.Column('model_version', sa.String(80), unique=True, nullable=False),
        sa.Column('algorithm', sa.String(80), nullable=False),
        sa.Column('model_path', sa.String(255), nullable=False),
        sa.Column('dataset_checksum', sa.String(64), nullable=False),
        sa.Column('training_data_count', sa.Integer(), nullable=False),
        sa.Column('testing_data_count', sa.Integer(), nullable=False),
        sa.Column('feature_count', sa.Integer(), nullable=False),
        sa.Column('r2_score', sa.Float(), nullable=False),
        sa.Column('mae', sa.Float(), nullable=False), sa.Column('rmse', sa.Float(), nullable=False),
        sa.Column('metadata', sa.JSON(), nullable=False),
        sa.Column('is_active', sa.Boolean(), nullable=False),
        sa.Column('trained_at', sa.DateTime(), nullable=False),
        sa.Column('created_at', sa.DateTime(), server_default=sa.func.now(), nullable=False),
        mysql_engine='InnoDB', mysql_charset='utf8mb4')
    op.create_index('ix_model_versions_is_active', 'model_versions', ['is_active'])
    op.create_table('prediction_histories',
        sa.Column('id', sa.Integer(), primary_key=True),
        sa.Column('prediction_code', sa.String(40), nullable=False, unique=True),
        sa.Column('input_data', sa.JSON(), nullable=False),
        sa.Column('predicted_price', sa.Numeric(18, 2), nullable=False),
        sa.Column('offered_price', sa.Numeric(18, 2)),
        sa.Column('lower_bound', sa.Numeric(18, 2)), sa.Column('upper_bound', sa.Numeric(18, 2)),
        sa.Column('price_difference', sa.Numeric(18, 2)),
        sa.Column('price_difference_percentage', sa.Numeric(12, 4)),
        sa.Column('market_comparison_status', sa.String(40)),
        sa.Column('model_version_id', sa.Integer(), sa.ForeignKey('model_versions.id'), nullable=False),
        sa.Column('result_metadata', sa.JSON(), nullable=False),
        sa.Column('created_at', sa.DateTime(), server_default=sa.func.now(), nullable=False),
        sa.CheckConstraint('predicted_price > 0', name='ck_history_price_positive'),
        sa.CheckConstraint('offered_price IS NULL OR offered_price > 0', name='ck_history_offer_positive'),
        mysql_engine='InnoDB', mysql_charset='utf8mb4')
    op.create_index('ix_prediction_histories_model_version_id', 'prediction_histories', ['model_version_id'])
    op.create_index('ix_prediction_histories_created_at', 'prediction_histories', ['created_at'])


def downgrade():
    op.drop_table('prediction_histories')
    op.drop_table('model_versions')
    op.drop_table('car_listings')
