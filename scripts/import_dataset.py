import json
import hashlib
import pandas as pd
from sqlalchemy import select
from sqlalchemy.dialects.mysql import insert
from sqlalchemy.orm import Session

from app.core.config import ROOT, get_settings
from app.core.database import get_engine
from app.ml.preprocessing import clean_data, discover_dataset, read_raw
from app.models import CarListing
from app.services.model_service import register_model


def import_data(session: Session) -> dict:
    path, _ = discover_dataset()
    raw, _, _ = read_raw(path)
    expected, _ = clean_data(raw)
    processed = get_settings().resolve(get_settings().processed_dataset_path)
    data = pd.read_csv(processed)
    if set(data.columns) != set(expected.columns) or data.source_record_hash.tolist() != expected.source_record_hash.tolist():
        raise ValueError('Dataset bersih tidak sesuai sumber. Jalankan training ulang.')
    if data.to_json(orient='records') != expected[data.columns].to_json(orient='records'):
        raise ValueError('Isi dataset bersih berbeda dari hasil transformasi sumber.')
    metadata = json.loads((ROOT / 'model/model_metadata.json').read_text(encoding='utf-8'))
    if metadata['dataset_checksum'] != hashlib.sha256(path.read_bytes()).hexdigest():
        raise ValueError('Dataset berbeda dari artefak training. Training ulang diperlukan.')
    existing = set(session.scalars(select(CarListing.source_record_hash).with_for_update()).all())
    inserted = 0
    skipped = 0
    for start in range(0, len(data), 200):
        values = []
        for row in data.iloc[start:start+200].to_dict('records'):
            if row['source_record_hash'] in existing:
                skipped += 1
                continue
            values.append({name: row[name] for name in [
                'source_record_hash', 'brand', 'model', 'production_year', 'mileage',
                'transmission', 'location', 'price',
            ]} | {'source_data': row})
        if values:
            statement = insert(CarListing).values(values)
            # No-op update preserves idempotency under concurrent import.
            session.execute(statement.on_duplicate_key_update(source_record_hash=statement.inserted.source_record_hash))
            inserted += len(values)
    register_model(session, metadata)
    session.flush()
    return {'inserted': inserted, 'skipped': skipped, 'failed': 0}


if __name__ == '__main__':
    try:
        with Session(get_engine()) as session, session.begin():
            result = import_data(session)
        print(json.dumps(result))
    except Exception:
        print('Import gagal dan transaksi di-rollback. Periksa konfigurasi MySQL dan migrasi.')
        raise
