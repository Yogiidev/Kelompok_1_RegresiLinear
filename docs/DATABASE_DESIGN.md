# Desain Database AutoValue

MySQL tetap menjadi database AutoValue. Konfigurasi lokal memakai 127.0.0.1 port 3306 melalui Laragon, satu schema autovalue_db, akun root, serta password kosong sesuai konfigurasi lokal. Kredensial dibaca dari .env dan tidak dikembalikan melalui API. Tidak ada schema terpisah untuk pengujian.

Restrukturisasi sepuluh fitur tidak memerlukan tabel baru, penggantian nama tabel, atau migrasi tambahan. Nama tabel aktual riwayat adalah prediction_histories (bentuk jamak). Nama tersebut dipertahankan agar data dan foreign key yang tersedia tetap utuh.

```mermaid
erDiagram
    MODEL_VERSIONS ||--o{ PREDICTION_HISTORIES : used_by
    MODEL_VERSIONS {
        int id PK
        string model_version UK
        json metadata
        bool is_active
    }
    PREDICTION_HISTORIES {
        int id PK
        string prediction_code UK
        int model_version_id FK
        json input_data
        decimal predicted_price
    }
    CAR_LISTINGS {
        int id PK
        string source_record_hash UK
        string brand
        string model
        int mileage
        decimal price
        json source_data
    }
```

car_listings menyediakan data eksplorasi, benchmark, dan analitik. model_versions mencatat identitas/checksum model. prediction_histories menyimpan snapshot input/output serta versi yang dipakai. Satu versi dapat dipakai banyak prediksi. Dataset tidak memiliki ID kendaraan asli; hash sumber mendukung idempotensi dan vehicle_group membantu pemisahan training/testing.

## Tabel `car_listings`

| Kolom | SQL type | Nullable |
|---|---|---|
| id | INTEGER | Tidak |
| source_record_hash | VARCHAR(64) | Tidak |
| brand | VARCHAR(80) | Tidak |
| model | VARCHAR(160) | Tidak |
| production_year | INTEGER | Tidak |
| mileage | INTEGER | Tidak |
| transmission | VARCHAR(40) | Tidak |
| location | VARCHAR(100) | Tidak |
| price | NUMERIC(18, 2) | Tidak |
| source_data | JSON | Tidak |
| created_at | DATETIME | Tidak |

Index ORM: ix_car_listings_brand (brand); ix_car_listings_location (location); ix_car_listings_mileage (mileage); ix_car_listings_model (model); ix_car_listings_price (price); ix_car_listings_production_year (production_year); ix_car_listings_transmission (transmission).

## Tabel `model_versions`

| Kolom | SQL type | Nullable |
|---|---|---|
| id | INTEGER | Tidak |
| model_name | VARCHAR(80) | Tidak |
| model_version | VARCHAR(80) | Tidak |
| algorithm | VARCHAR(80) | Tidak |
| model_path | VARCHAR(255) | Tidak |
| dataset_checksum | VARCHAR(64) | Tidak |
| training_data_count | INTEGER | Tidak |
| testing_data_count | INTEGER | Tidak |
| feature_count | INTEGER | Tidak |
| r2_score | FLOAT | Tidak |
| mae | FLOAT | Tidak |
| rmse | FLOAT | Tidak |
| metadata | JSON | Tidak |
| is_active | BOOLEAN | Tidak |
| trained_at | DATETIME | Tidak |
| created_at | DATETIME | Tidak |

Index ORM: ix_model_versions_is_active (is_active).

## Tabel `prediction_histories`

| Kolom | SQL type | Nullable |
|---|---|---|
| id | INTEGER | Tidak |
| prediction_code | VARCHAR(40) | Tidak |
| input_data | JSON | Tidak |
| predicted_price | NUMERIC(18, 2) | Tidak |
| offered_price | NUMERIC(18, 2) | Ya |
| lower_bound | NUMERIC(18, 2) | Ya |
| upper_bound | NUMERIC(18, 2) | Ya |
| price_difference | NUMERIC(18, 2) | Ya |
| price_difference_percentage | NUMERIC(12, 4) | Ya |
| market_comparison_status | VARCHAR(40) | Ya |
| model_version_id | INTEGER | Tidak |
| result_metadata | JSON | Tidak |
| created_at | DATETIME | Tidak |

Index ORM: ix_prediction_histories_created_at (created_at); ix_prediction_histories_model_version_id (model_version_id).

## Constraint dan representasi

Semua tabel memakai InnoDB dan utf8mb4. Primary key adalah id. source_record_hash, model_version, dan prediction_code memiliki unique constraint. Harga listing dan hasil prediksi wajib positif; mileage nonnegatif; offered_price positif jika diisi. model_version_id memiliki foreign key ke model_versions.id. MySQL 8.0.16+ diperlukan untuk enforcement CHECK.

Harga disimpan sebagai DECIMAL(18,2) dan selisih persentase DECIMAL(12,4). JSON source_data menyimpan seluruh atribut bersih termasuk perlengkapan. JSON input_data menyimpan spesifikasi dan penawaran pengguna. ORM memetakan kolom metadata menjadi atribut model_metadata karena nama metadata digunakan SQLAlchemy.

Timestamp diperlakukan sebagai UTC. Engine menetapkan time_zone sesi +00:00. trained_at dikonversi dari waktu UTC artefak. API mengembalikan timestamp dengan Z dan filter ber-offset dikonversi ke UTC. Riwayat lama tetap dapat dibaca setelah konsolidasi endpoint.

## Migrasi dan import

Untuk setup baru, buat .env dari .env.example lalu isi konfigurasi aktual. Placeholder password tidak boleh dipakai sebagai kredensial. database/init.sql membuat schema utama jika belum tersedia; operator menyiapkan akun/kredensial pada server yang dipakai. Tidak ada perintah reset pada alur setup.

```powershell
python -m alembic upgrade head
python -m scripts.import_dataset
```

Alembic revision 0001 membuat tiga tabel, index, constraint, dan relasi. Script import membandingkan CSV bersih dengan transformasi sumber serta checksum metadata. Batch maksimal 200 baris; unique hash dan upsert menjaga idempotensi. Registrasi versi dan import berada pada satu transaksi. Gagal berarti rollback dan exit code gagal. Deadlock dari MySQL juga menyebabkan rollback; command dapat dijalankan kembali.

Registrasi mengunci versi yang ada sebelum mengganti status aktif dan melakukan upsert versi artefak. Model PKL tetap disimpan sebagai file, bukan dipindahkan ke MySQL.

## Inferensi dan penyimpanan

POST /predict serta /predict/batch memvalidasi semua input dan menjalankan satu jalur estimate/pipeline. Penyimpanan dilakukan setelah seluruh inferensi berhasil, dengan satu transaksi per request. Snapshot merujuk versi artefak yang terdaftar aktif. prediction_id dan history_saved=true hanya diberikan setelah commit.

Jika inference gagal, tidak ada history baru. Jika database/registrasi versi gagal setelah inference berhasil, hasil estimasi tetap tersedia dengan history_saved=false dan warning. Tidak ada klaim bahwa riwayat tersimpan. Batch tidak menyimpan sebagian history ketika transaksi gagal.

Benchmark, compare, simulate, metadata, dan endpoint GET tidak menambahkan history. Query benchmark memakai merek/varian sama dan tahun ±2; statistik/histogram memakai semua kecocokan. Daftar pembanding dibatasi 20 dan scatter 500. Eksplorasi dan analytics memakai filter yang sama; sorting dibatasi daftar kolom yang diizinkan. Pencarian memperlakukan persen/underscore sebagai karakter literal.

GET /predictions/history menggabungkan daftar, pencarian, filter, pagination, dan ringkasan yang dihitung atas seluruh hasil filter. GET /model?include_versions=true menyediakan versi database tanpa endpoint khusus tambahan.

