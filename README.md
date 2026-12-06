# AutoValue - Kelompok 1, Jalur B

AutoValue menyediakan estimasi harga penawaran mobil bekas dalam Rupiah menggunakan Multiple Linear Regression, Supervised Learning - Regression. Proyek menggunakan enam tahap CRISP-DM, FastAPI, dan MySQL. Pengguna sasaran adalah pembeli, penjual, dealer, dan showroom yang memerlukan acuan historis serta penjelasan keterbatasan estimasi.

Tujuannya adalah mempelajari hubungan spesifikasi kendaraan dengan harga, membandingkan penawaran, melakukan simulasi, dan menempatkan estimasi terhadap kendaraan historis sejenis. Estimasi bukan kepastian harga transaksi atau kondisi pasar real-time.

## Sepuluh fitur

| No. | Kelompok | Fitur | Cakupan |
|---|---|---|---|
| 1 | Inti | Prediksi Harga Mobil | Prediksi tunggal/batch dengan validasi dan penyimpanan history. |
| 2 | Inti | Benchmark Harga Historis | Posisi estimasi terhadap listing sejenis, statistik, histogram, dan scatter. |
| 3 | Inti | Perbandingan Mobil | Spesifikasi, estimasi, harga penawaran, selisih nominal/persen, serta peringkat. |
| 4 | Inti | Simulasi Harga | Baseline dan satu/beberapa skenario spesifikasi, tanpa klaim sebab-akibat. |
| 5 | Inti | Eksplorasi Data Mobil | Pencarian, filter, sorting, pagination, dan detail data historis. |
| 6 | Inti | Analisis Harga Pasar | Ringkasan, distribusi, serta hubungan atribut pada listing historis. |
| 7 | Pendukung | Riwayat Prediksi | Snapshot input/output, versi, waktu, pencarian, filter, dan ringkasan. |
| 8 | Pendukung | Informasi Dataset | Identitas, dictionary, kualitas, cleaning, serta pembagian data. |
| 9 | Pendukung | Evaluasi Model | Konfigurasi, seleksi fitur, metrik, grafik, koefisien, serta batas dukungan. |
| 10 | Pendukung | Integrasi dan Status Sistem | Metadata form, contoh, health, CORS, serta OpenAPI. |

Sepuluh fitur adalah kelompok fungsional, bukan jumlah endpoint atau tabel. Backend menyediakan 19 endpoint fungsional tanpa prefix `/api` atau versi.

## Dataset, notebook, dan model

Sumber disebut Used Car Listings in Indonesia dari Kaggle dalam brief. File mentah memuat 609 baris × 20 kolom. URL asli, lisensi, serta periode pengumpulan belum terverifikasi dan tidak dikarang. Tidak ada atribut bahan bakar, tanggal listing, riwayat servis, kecelakaan, atau kondisi fisik.

Kilometer sumber diinterpretasikan sebagai angka dikali 1.000, misalnya 72.14 menjadi 72.140 km. Asumsi ini belum dikonfirmasi penerbit. API menerima kilometer utuh. Restrukturisasi backend mempertahankan skala dan artefak training yang sama; tidak melakukan perubahan satuan secara spekulatif.

| CRISP-DM | Implementasi |
|---|---|
| Business Understanding | Masalah, tujuan bisnis/ML, pengguna, persamaan, sepuluh fitur, batasan |
| Data Understanding | Dictionary, tipe, statistik, kualitas, EDA dengan grafik dan interpretasi |
| Data Preparation | Cleaning, missing, duplikat, IQR, seleksi fitur, X/y, split kelompok, imputasi, encoding, scaling |
| Modeling | LinearRegression basic/extended, 5-fold CV training, konfigurasi final, intercept/koefisien |
| Evaluation | R², MAE, RMSE, baseline, residual, generalisasi, cakupan API dan multikolinearitas |
| Deployment | Ekspor/reload Joblib, inferensi, FastAPI, MySQL, request/response, serta benchmark historis |

Notebook berisi 29 Markdown Cell, 25 Code Cell tereksekusi, dan 12 output gambar. GroupShuffleSplit 80/20 seed 42 menghasilkan 487 training dan 122 testing. Pendekatan ini memenuhi pemisahan train-test sambil menjaga kelompok kendaraan. Imputer, scaler, dan encoder di-fit hanya pada training, termasuk pada setiap fold CV.

Konfigurasi extended dipilih dari RMSE CV training, dengan 17 fitur: merek, model/varian, tahun produksi, kilometer, transmisi, lokasi, serta 11 flag perlengkapan. Harga adalah target. Cicilan dikeluarkan karena potensi turunan target; paritas plat hanya disimpan sebagai historis. Pipeline memuat SimpleImputer, StandardScaler, OneHotEncoder, dan LinearRegression. Sebanyak 13 input numerik serta 4 kategorikal menghasilkan 125 kolom transformasi.

| Evaluasi | R² | MAE IDR | RMSE IDR |
|---|---:|---:|---:|
| Training | 0.882348 | 12,191,521.61 | 22,609,854.65 |
| Testing | 0.659571 | 19,863,289.83 | 40,643,272.23 |
| Baseline mean | -0.024753 | 50,600,338.30 | 70,515,578.70 |

Nilai di atas berasal dari artefak evaluasi yang tersedia, bukan eksperimen baru. Seluruh 122 observasi masuk evaluasi utama. API mendukung 100 observasi (81,97%) dan menolak 22 observasi dengan kategori/kombinasi di luar training. Metrik subset tersedia pada `/model/evaluation` di `deployment_support` dan tidak menggantikan metrik seluruh test set.

PKL versi `1.0.0-e527aa3503cf` tetap dipakai. Gap train/test dan rank matriks 122 dari 125 kolom membatasi generalisasi serta interpretasi koefisien. R² bukan persentase akurasi. `price_range=null` karena interval belum dikalibrasi.

`model_metadata.json` menyimpan identitas, fitur, audit, koefisien, kategori, dependency, split, serta bukti reproduksi. `evaluation_metrics.json` menyimpan metrik dan visualisasi. Dua artefak dipertahankan utuh; API hanya menampilkan field evaluasi kanonis sehingga alias lama tidak berulang dalam respons.

## Struktur source aktual

```text
Kelompok_1_RegresiLinear/
├── app/
│   ├── frontend/                 [frontend SvelteKit, lihat README di dalamnya]
│   ├── core/
│   │   ├── __init__.py
│   │   ├── config.py
│   │   ├── database.py
│   │   └── exceptions.py
│   ├── ml/
│   │   ├── __init__.py
│   │   └── preprocessing.py
│   ├── models/
│   │   ├── __init__.py
│   │   ├── car_listing.py
│   │   ├── model_version.py
│   │   └── prediction_history.py
│   ├── routers/
│   │   ├── __init__.py
│   │   ├── analytics.py
│   │   ├── benchmark.py
│   │   ├── car_listing.py
│   │   ├── comparison.py
│   │   ├── dataset.py
│   │   ├── integration.py
│   │   ├── model_performance.py
│   │   ├── prediction.py
│   │   ├── prediction_history.py
│   │   └── simulation.py
│   ├── schemas/
│   │   ├── __init__.py
│   │   ├── analytics.py
│   │   ├── car_listing.py
│   │   ├── common.py
│   │   ├── comparison.py
│   │   ├── metadata.py
│   │   ├── model_performance.py
│   │   ├── prediction.py
│   │   └── simulation.py
│   ├── services/
│   │   ├── __init__.py
│   │   ├── analytics_service.py
│   │   ├── car_service.py
│   │   ├── comparison_service.py
│   │   ├── ml_service.py
│   │   ├── model_service.py
│   │   ├── prediction_service.py
│   │   └── simulation_service.py
│   ├── utils/
│   │   ├── __init__.py
│   │   └── response.py
│   ├── __init__.py
│   ├── main.py
│   └── requirements.txt
├── database/
│   ├── migrations/
│   │   ├── versions/
│   │   │   └── 0001_initial.py
│   │   └── env.py
│   └── init.sql
├── dataset/
│   ├── processed/
│   │   └── data_bersih.csv
│   └── data_mentah.csv
├── docs/
│   ├── DATABASE_DESIGN.md
│   └── FRONTEND_INTEGRATION.md
├── model/
│   ├── evaluation_metrics.json
│   ├── model_kelompok.pkl
│   └── model_metadata.json
├── notebook/
│   └── analisis_crisp_dm.ipynb
├── scripts/
│   ├── __init__.py
│   └── import_dataset.py
├── .env.example
├── .gitignore
├── README.md
└── alembic.ini
```

Git mengecualikan folder `.venv/`, `venv/`, dan `node_modules/` yang berisi dependensi terpasang. File `app/requirements.txt`, `app/frontend/package.json`, dan `app/frontend/package-lock.json` tetap disertakan untuk pemasangan ulang melalui pip dan npm. File `.env` serta hasil build dan cache dapat disertakan saat `git add`. Folder `__pycache__/` dan `app/frontend/build/` adalah hasil proses yang dapat dibuat ulang. Folder `app/frontend/.svelte-kit/` dipakai SvelteKit saat berjalan; hapus hanya setelah server frontend berhenti. Frontend Svelte tersedia pada app/frontend; panduan menjalankannya ada pada bagian integrasi frontend di bawah.

## Instalasi dari awal

Environment yang tersedia menggunakan Windows, Python 3.15.2, dan MySQL 8.0.30. MySQL 8.0.16+ diperlukan untuk CHECK constraint. Jalankan command dari root proyek.

```powershell
cd "D:\Semester 7\Data Science\Kelompok_1_RegresiLinear"
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r app/requirements.txt
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

`app/requirements.txt` memuat seluruh dependency Python beserta versi pasti yang digunakan environment, termasuk dependency transitif. Paket khusus Windows memakai penanda platform. Kompatibilitas PKL bergantung pada versi Scikit-learn/Joblib yang sesuai metadata. Linux/macOS memakai `source .venv/bin/activate` untuk aktivasi.

Isi `.env` sesuai instalasi. `.env.example` menggunakan placeholder password. Konfigurasi lokal yang sudah tersedia memakai `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_USER=root`, `DB_PASSWORD=` kosong, dan `DB_NAME=autovalue_db`. Pertahankan `.env` yang sudah benar. Jangan menyalin placeholder sebagai password aktual. `APP_NAME`, `APP_HOST`, dan `APP_PORT` dipakai entry point backend; CORS memakai `CORS_ORIGINS`.

Aktifkan MySQL melalui Laragon. Untuk setup database baru pada instalasi lokal ini, jalankan bootstrap sebelum migrasi. Command berikut memakai akun root tanpa password sesuai konfigurasi lokal. Sesuaikan executable dan kredensial pada instalasi lain.

```powershell
Get-Content database/init.sql | & "D:\Installations\laragon\bin\mysql\mysql-8.0.30-winx64\bin\mysql.exe" -h127.0.0.1 -P3306 -uroot
python -m alembic upgrade head
python -m scripts.import_dataset
```

Bootstrap hanya membuat schema jika belum ada. Migrasi membuat tabel dan constraint. Import memvalidasi sumber/hasil cleaning, melakukan upsert berdasarkan hash, serta mendaftarkan versi model dalam transaksi. Tidak ada reset database. Nama tabel aktual adalah `car_listings`, `model_versions`, dan `prediction_histories`.

## Menjalankan backend yang sudah siap

Aktifkan MySQL port 3306 melalui Laragon, kemudian:

```powershell
cd "D:\Semester 7\Data Science\Kelompok_1_RegresiLinear"
.\.venv\Scripts\Activate.ps1
python -m app.main
```

Buka Swagger `http://localhost:5001/docs`, ReDoc `/redoc`, atau status `/health`. Entry point membaca host/port dari `.env`. Untuk pengembangan dengan reload, gunakan `python -m uvicorn app.main:app --host 127.0.0.1 --port 5001 --reload`; flag CLI tersebut menentukan host/port.

Hentikan backend dengan `Ctrl+C`. Kelola penghentian MySQL melalui Laragon. Menjalankan backend hanya memuat PKL yang tersedia dan tidak memerlukan training ulang.

## Menjalankan notebook

```powershell
python -m jupyterlab notebook/analisis_crisp_dm.ipynb
```

Jalankan sel berurutan jika memang ingin mengulangi eksperimen. Eksekusi notebook menulis ulang PKL, dua JSON, dan CSV bersih. Setelah artefak berubah, jalankan kembali import dataset dan restart backend agar versi MySQL serta model dalam memori konsisten. Restrukturisasi backend sendiri tidak mengubah hasil training.

## Endpoint aktual

| Method | Endpoint | Fungsi |
|---|---|---|
| POST | `/predict` | Estimasi harga penawaran kendaraan |
| POST | `/predict/batch` | Prediksi maksimum 50 kendaraan |
| POST | `/predict/benchmark` | Posisi estimasi terhadap harga kendaraan historis sejenis |
| POST | `/compare` | Bandingkan kendaraan dan harga penawaran |
| POST | `/simulate` | Simulasikan satu atau beberapa perubahan spesifikasi |
| GET | `/cars` | Cari dan filter listing historis dengan sorting dan pagination |
| GET | `/cars/{id}` | Detail satu listing historis |
| GET | `/analytics/summary` | Statistik dan insight harga listing historis |
| GET | `/analytics/distributions` | Histogram harga dan distribusi kategori |
| GET | `/analytics/relationships` | Scatter harga dan korelasi atribut numerik |
| GET | `/predictions/history` | Cari dan filter riwayat beserta ringkasan seluruh hasil filter |
| GET | `/predictions/history/{id}` | Detail snapshot prediksi dan versi model |
| GET | `/dataset` | Identitas, kualitas, cleaning, dan pembagian dataset |
| GET | `/dataset/dictionary` | Arti, tipe, satuan, dan peran seluruh atribut |
| GET | `/model` | Identitas, fitur, seleksi, preprocessing, dan versi model |
| GET | `/model/evaluation` | Metrik, grafik evaluasi, cakupan API, dan interpretasi |
| GET | `/model/coefficients` | Intercept dan koefisien pada skala transformasi |
| GET | `/metadata` | Kontrak lengkap form beserta kategori, kombinasi, dan contoh |
| GET | `/health` | Status API, artefak model, dan koneksi MySQL |

## Request dan respons

Contoh lengkap input `/predict` berasal dari dataset dan didukung model:

```json
{
  "brand": "Daihatsu",
  "production_year": 2018,
  "mileage": 10508,
  "transmission": "Manual",
  "model": "AYLA X 1.2",
  "location": "Jakarta Utara",
  "rear_camera": 0,
  "sun_roof": 0,
  "auto_retract_mirror": 0,
  "electric_parking_brake": 0,
  "map_navigator": 0,
  "vehicle_stability_control": 0,
  "keyless_push_start": 0,
  "sports_mode": 0,
  "camera_360_view": 0,
  "power_sliding_door": 0,
  "auto_cruise_control": 0
}
```

Tambahkan `offered_price` secara opsional untuk perbandingan penawaran. Nilai tersebut tidak masuk prediktor. Respons selalu mempertahankan `status="sukses"` dan `prediksi` numerik dalam IDR. `data` berisi hasil yang sama bentuknya dengan item batch, informasi versi, warning, dan `history_saved`. Contoh respons lengkap dihasilkan oleh `/metadata` dan dijelaskan di [panduan integrasi](docs/FRONTEND_INTEGRATION.md).

`/predict/benchmark` menerima `{"car": <input lengkap>, "limit": 10, "bins": 10}`. Histogram dan scatter memuat harga listing aktual serta marker estimasi pengguna. Grafik ini berbeda dari actual versus predicted pada evaluasi. Pembanding memakai merek/varian sama serta toleransi tahun ±2; hasil kosong disertai statistik null dan warning. Benchmark, compare, dan simulate tidak menyimpan history.

## Demonstrasi

AutoValue hanya memakai `autovalue_db` pada MySQL port 3306. Jalankan migrasi dan import sesuai langkah persiapan sebelum demonstrasi.

Alur demo backend: buka `/health`, ambil `/metadata`, kirim input baru ke `/predict`, lihat `/predict/benchmark`, bandingkan/simulasikan kendaraan, jelajahi `/cars` dan analitik, lalu periksa riwayat serta `/model/evaluation`. Alur ini mendukung presentasi 15-20 menit dan uji input langsung 10 menit. Frontend tersedia dan dapat digunakan untuk demonstrasi lokal; presentasi resmi serta deployment publik masih memerlukan verifikasi tersendiri.

Detail database berada pada [DATABASE_DESIGN.md](docs/DATABASE_DESIGN.md). Kontrak endpoint, query, JSON, grafik, error, serta perpindahan endpoint lama berada pada [FRONTEND_INTEGRATION.md](docs/FRONTEND_INTEGRATION.md).


## Menjalankan frontend dan integrasi aplikasi

Frontend AutoValue berada di app/frontend dengan Svelte 5, SvelteKit, TypeScript, Tailwind CSS, shadcn-svelte, Lucide, ECharts, dan Fontsource. Tujuh menu mencakup seluruh sepuluh fitur serta 19 endpoint backend. Model, dataset, notebook, skema, dan konfigurasi MySQL dipertahankan.

Aktifkan MySQL port 3306, kemudian jalankan backend pada terminal pertama menggunakan command di atas. Pada terminal kedua:

```powershell
cd "D:\Semester 7\Data Science\Kelompok_1_RegresiLinear\app\frontend"
npm ci
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
npm run dev
```

Buka http://localhost:5173. PUBLIC_API_BASE_URL default http://localhost:5001, sesuai CORS lokal backend. Dependensi yang sudah terpasang tidak perlu dipasang ulang setiap kali menjalankan aplikasi. Hentikan masing-masing server menggunakan Ctrl+C.

Pemeriksaan frontend: npm run check dan npm run build. Build static membutuhkan fallback ke index.html untuk route detail.

Lihat [README frontend](app/frontend/README.md) untuk konfigurasi, halaman, pemetaan endpoint, visualisasi, serta prosedur menjalankan aplikasi. Svelte merupakan frontend alternatif untuk REST API Jalur B; persetujuan akademik mengikuti pengampu. Tidak ada perubahan algoritma atau retraining untuk membangun frontend ini.
