import csv
import hashlib
import json
import re
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LinearRegression
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

from app.core.config import ROOT, get_settings

# Mapping confirmed against the original 20-column file during audit.
COLUMN_MAPPING = {
    'car name': 'model', 'brand': 'brand', 'year': 'production_year',
    'mileage (km)': 'mileage', 'location': 'location',
    'transmission': 'transmission', 'plate type': 'plate_type',
    'rear camera': 'rear_camera', 'sun roof': 'sun_roof',
    'auto retract mirror': 'auto_retract_mirror',
    'electric parking brake': 'electric_parking_brake',
    'map navigator': 'map_navigator',
    'vehicle stability control': 'vehicle_stability_control',
    'keyless push start': 'keyless_push_start', 'sports mode': 'sports_mode',
    '360 camera view': 'camera_360_view', 'power sliding door': 'power_sliding_door',
    'auto cruise control': 'auto_cruise_control', 'price (Rp)': 'price',
    'instalment (Rp|Monthly)': 'monthly_instalment',
}
BINARY_FEATURES = [
    'rear_camera', 'sun_roof', 'auto_retract_mirror', 'electric_parking_brake',
    'map_navigator', 'vehicle_stability_control', 'keyless_push_start',
    'sports_mode', 'camera_360_view', 'power_sliding_door', 'auto_cruise_control',
]
BASE_FEATURES = ['brand', 'production_year', 'mileage', 'transmission']
FULL_FEATURES = BASE_FEATURES + ['model', 'location'] + BINARY_FEATURES
CATEGORICAL = ['brand', 'model', 'transmission', 'location']
NUMERIC = ['production_year', 'mileage'] + BINARY_FEATURES
FEATURE_DESCRIPTIONS = {
    'brand': 'Merek kendaraan', 'model': 'Nama model beserta varian dari car name',
    'production_year': 'Tahun produksi kendaraan', 'mileage': 'Jarak tempuh dalam kilometer',
    'location': 'Lokasi listing, termasuk Unknown untuk lokasi tidak diketahui',
    'transmission': 'Jenis transmisi', 'plate_type': 'Paritas plat kendaraan',
    'price': 'Harga penawaran dalam Rupiah',
    'monthly_instalment': 'Cicilan per bulan dalam Rupiah, berpotensi merupakan turunan harga',
    'rear_camera': 'Kamera belakang', 'sun_roof': 'Sunroof',
    'auto_retract_mirror': 'Spion lipat otomatis', 'electric_parking_brake': 'Rem parkir elektrik',
    'map_navigator': 'Navigasi peta', 'vehicle_stability_control': 'Kontrol stabilitas kendaraan',
    'keyless_push_start': 'Tombol start tanpa kunci', 'sports_mode': 'Mode sport',
    'camera_360_view': 'Kamera 360 derajat', 'power_sliding_door': 'Pintu geser elektrik',
    'auto_cruise_control': 'Cruise control otomatis',
}


def feature_selection_table(data, selected_features: list[str]) -> list[dict]:
    rows = []
    for name in COLUMN_MAPPING.values():
        used = name in selected_features
        reason = 'Tersedia sebelum prediksi, relevan secara substantif, termasuk konfigurasi terpilih melalui CV training.'
        if name == 'price':
            reason = 'Variabel dependen, hanya digunakan sebagai target.'
        elif name == 'monthly_instalment':
            reason = 'Potensi turunan target harga sehingga berisiko data leakage.'
        elif name == 'plate_type':
            reason = 'Relevansi substantif terhadap nilai kendaraan lemah, dipertahankan sebagai data historis.'
        elif not used:
            reason = 'Tidak termasuk konfigurasi dengan RMSE validasi training terendah.'
        rows.append({'name': name, 'used': used, 'reason': reason,
                     'data_type': 'string' if name in CATEGORICAL or name == 'plate_type' else str(data[name].dtype),
                     'description': FEATURE_DESCRIPTIONS[name]})
    return rows


def snake_case(name: str) -> str:
    return re.sub(r'[^a-z0-9]+', '_', name.lower()).strip('_')


def dump_json(path: Path, value: object) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2, allow_nan=False), encoding='utf-8')


def discover_dataset() -> tuple[Path, list[dict]]:
    candidates = []
    for path in sorted((ROOT / 'dataset').glob('*.csv')):
        frame, encoding, delimiter = read_raw(path)
        candidates.append({
            'file': path.name, 'rows': len(frame), 'columns': frame.columns.tolist(),
            'encoding': encoding, 'delimiter': delimiter,
            'sha256': hashlib.sha256(path.read_bytes()).hexdigest(),
        })
    supported = [item for item in candidates if set(COLUMN_MAPPING).issubset(item['columns'])]
    if not supported:
        raise ValueError('Tidak ditemukan dataset dengan skema yang telah diaudit. Jalankan audit ulang.')
    configured = get_settings().resolve(get_settings().dataset_path)
    selected = next((item for item in supported if item['file'] == configured.name), supported[0])
    if len({item['sha256'] for item in supported}) > 1:
        raise ValueError('Beberapa dataset berbeda ditemukan. Tentukan sumber melalui audit sebelum training.')
    return ROOT / 'dataset' / selected['file'], candidates


def read_raw(path: Path) -> tuple[pd.DataFrame, str, str]:
    raw = path.read_bytes()
    encoding = 'utf-8-sig'
    try:
        content = raw.decode(encoding)
    except UnicodeDecodeError:
        encoding = 'cp1252'
        content = raw.decode(encoding)
    delimiter = csv.Sniffer().sniff(content[:8192], delimiters=',;\t|').delimiter
    return pd.read_csv(path, dtype=str, encoding=encoding, sep=delimiter), encoding, delimiter


def clean_data(raw: pd.DataFrame) -> tuple[pd.DataFrame, dict]:
    missing = set(COLUMN_MAPPING) - set(raw.columns)
    if missing:
        raise ValueError(f'Kolom sumber berubah, audit ulang diperlukan: {sorted(missing)}')
    data = raw.rename(columns={name: COLUMN_MAPPING.get(name, snake_case(name)) for name in raw})
    for name in ['brand', 'model', 'location', 'transmission', 'plate_type']:
        data[name] = data[name].str.strip().str.replace(r'\s+', ' ', regex=True)
    for name in ['production_year', 'price', 'monthly_instalment', 'mileage'] + BINARY_FEATURES:
        data[name] = pd.to_numeric(data[name], errors='coerce')
    # Source uses truncated decimal representations of thousands of km (72.14 -> 72,140 km).
    data['mileage'] = (data['mileage'] * 1000).round()
    valid = (
        data['price'].gt(0) & np.isfinite(data['price'])
        & data['production_year'].between(1886, 2026)
        & data['mileage'].between(0, 2_000_000)
        & data[BINARY_FEATURES].isin([0, 1]).all(axis=1)
        & data[['brand', 'model', 'transmission', 'location']].notna().all(axis=1)
    )
    invalid_count = int((~valid).sum())
    data = data.loc[valid].copy()
    before = len(data)
    data = data.drop_duplicates(subset=list(COLUMN_MAPPING.values())).reset_index(drop=True)
    duplicate_count = before - len(data)
    for name in ['production_year', 'mileage'] + BINARY_FEATURES:
        data[name] = data[name].astype(int)
    data['source_record_hash'] = [
        hashlib.sha256(json.dumps(row, sort_keys=True, ensure_ascii=False).encode()).hexdigest()
        for row in data[list(COLUMN_MAPPING.values())].to_dict('records')
    ]
    identity = ['brand', 'model', 'production_year', 'mileage', 'transmission']
    data['vehicle_group'] = data[identity].astype(str).agg('|'.join, axis=1)
    return data, {'invalid_rows_removed': invalid_count, 'duplicates_removed': duplicate_count,
                  'clean_rows': len(data), 'vehicle_groups': data['vehicle_group'].nunique()}


def audit_dataset() -> tuple[pd.DataFrame, dict]:
    path, candidates = discover_dataset()
    raw, encoding, delimiter = read_raw(path)
    data, cleaning = clean_data(raw)
    dictionary = []
    for original in raw:
        internal = COLUMN_MAPPING.get(original, snake_case(original))
        role = 'feature' if internal in FULL_FEATURES else 'historical_only'
        if internal == 'price':
            role = 'target'
        if internal == 'monthly_instalment':
            role = 'excluded_target_leakage'
        dictionary.append({
            'original': original, 'name': internal, 'raw_type': str(raw[original].dtype),
            'data_type': str(data[internal].dtype), 'missing': int(raw[original].isna().sum()),
            'description': FEATURE_DESCRIPTIONS.get(internal, internal.replace('_', ' ')),
            'unique': int(raw[original].nunique()), 'role': role,
            'unit': 'IDR' if internal in ['price', 'monthly_instalment'] else
                    'km' if internal == 'mileage' else 'year' if internal == 'production_year' else None,
        })
    outliers = {}
    for name in ['price', 'production_year', 'mileage']:
        q1, q3 = data[name].quantile([.25, .75])
        outliers[name] = int(((data[name] < q1 - 1.5 * (q3 - q1)) |
                              (data[name] > q3 + 1.5 * (q3 - q1))).sum())
    audit = {
        'file': path.name, 'sha256': hashlib.sha256(path.read_bytes()).hexdigest(),
        'encoding': encoding, 'delimiter': delimiter, 'raw_rows': len(raw), 'raw_columns': len(raw.columns),
        'candidates': candidates, 'selection_reason': 'Satu sumber berisi skema listing mobil yang sesuai audit. Salinan identik diabaikan.',
        'dictionary': dictionary, 'duplicate_rows': int(raw.duplicated().sum()),
        'cleaning': cleaning, 'outliers_iqr': outliers,
        'missing_before': {COLUMN_MAPPING.get(name, snake_case(name)): int(raw[name].isna().sum()) for name in raw},
        'missing_after': {name: int(data[name].isna().sum()) for name in COLUMN_MAPPING.values()},
        'duplicates_before': int(raw.duplicated().sum()),
        'duplicates_after': int(data.duplicated(subset=list(COLUMN_MAPPING.values())).sum()),
        'category_normalization': {
            name: {'raw_unique': int(raw[original].nunique()), 'clean_unique': int(data[name].nunique()),
                   'whitespace_changed': int((raw[original].fillna('') != raw[original].fillna('').str.strip().str.replace(r'\s+', ' ', regex=True)).sum())}
            for original, name in COLUMN_MAPPING.items() if name in CATEGORICAL or name == 'plate_type'
        },
        'numeric_summary': data[['price', 'production_year', 'mileage']].describe().to_dict(),
        'categories': {name: data[name].value_counts().to_dict() for name in CATEGORICAL},
        'instalment_price_correlation': float(data['price'].corr(data['monthly_instalment'])),
        'has_listing_time': False, 'source_url': None, 'license': None, 'collection_period': None,
        'mileage_interpretation': 'Nilai sumber dikali 1000, termasuk 72.14 menjadi 72140 km. Interpretasi pola angka dan satuan Indonesia, belum terverifikasi ke penerbit.',
    }
    return data, audit


def build_pipeline(features: list[str]) -> Pipeline:
    numeric = [name for name in NUMERIC if name in features]
    categorical = [name for name in CATEGORICAL if name in features]
    preprocessing = ColumnTransformer([
        ('numeric', Pipeline([('imputer', SimpleImputer(strategy='median')),
                              ('scaler', StandardScaler())]), numeric),
        ('categorical', Pipeline([('imputer', SimpleImputer(strategy='most_frequent')),
                                  ('encoder', OneHotEncoder(handle_unknown='ignore', min_frequency=2))]), categorical),
    ], sparse_threshold=1.0)
    return Pipeline([('preprocessing', preprocessing), ('regression', LinearRegression())])
