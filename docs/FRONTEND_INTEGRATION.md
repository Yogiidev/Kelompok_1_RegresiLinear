# Integrasi Frontend AutoValue

Base URL lokal `http://localhost:5001`. Backend terdiri dari tepat 10 kelompok fitur dengan 19 endpoint fungsional. Frontend dikembangkan terpisah. Swagger `/docs`, ReDoc `/redoc`, dan `/openapi.json` disediakan FastAPI. Tidak ada prefix `/api` atau versi.

## Sepuluh kelompok fitur dan endpoint aktif

| No. | Fitur | Endpoint |
|---|---|---|
| 1 | Prediksi Harga Mobil | POST /predict, POST /predict/batch |
| 2 | Benchmark Harga Historis | POST /predict/benchmark |
| 3 | Perbandingan Mobil | POST /compare |
| 4 | Simulasi Harga | POST /simulate |
| 5 | Eksplorasi Data Mobil | GET /cars, GET /cars/{id} |
| 6 | Analisis Harga Pasar | GET /analytics/summary, /analytics/distributions, /analytics/relationships |
| 7 | Riwayat Prediksi | GET /predictions/history, /predictions/history/{id} |
| 8 | Informasi Dataset | GET /dataset, /dataset/dictionary |
| 9 | Evaluasi Model | GET /model, /model/evaluation, /model/coefficients |
| 10 | Integrasi dan Status Sistem | GET /metadata, GET /health |

| Method | Endpoint | Tujuan |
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

## Kontrak JSON dan error

Sukses memakai `{"status":"sukses","message":"...","data":...}`. Daftar mobil/riwayat menambahkan `pagination` pada tingkat atas, dengan `page`, `limit`, `total`, dan `total_pages`. Riwayat juga memiliki `summary` pada tingkat atas. Distribusi analitik menempatkan kelompok dan pagination di dalam `data` karena respons juga membawa histogram.

POST /predict mempertahankan field tingkat atas `prediksi` yang diwajibkan modul. `data.predicted_price` dipertahankan agar bentuk hasil tunggal sama dengan item batch/benchmark/compare/simulate. Mata uang berada pada `data.currency`; tidak ada alias currency tambahan di tingkat atas.

```json
{"status":"error","message":"Input tidak valid.","error":{"code":"VALIDATION_ERROR","details":[{"location":["body","mileage"],"message":"Input should be greater than or equal to 0","type":"greater_than_equal"}]}}
```

| HTTP | Makna |
|---|---|
| 200 | Operasi yang diminta berhasil |
| 400 | Model menghasilkan estimasi nonfinite, nonpositif, atau melampaui batas kelayakan |
| 404 | ID atau resource tidak tersedia |
| 422 | Body, kategori/kombinasi, query, rentang, atau skenario invalid |
| 500 | Error internal; respons tidak memuat detail kredensial |
| 503 | Model atau database yang diperlukan tidak siap |

Jika inference berhasil tetapi penyimpanan gagal, prediksi tetap HTTP 200 dengan `history_saved=false`, `prediction_id=null`, dan warning kegagalan penyimpanan. Jika inference gagal, request error dan tidak ada history baru. Endpoint yang membutuhkan query MySQL tidak memakai data pengganti ketika database gagal.

## Metadata dan input kendaraan

Mulai dari GET /metadata. `features` berisi 17 field wajib, tipe, satuan, batas logis, observed_min/max training, kategori, placeholder, dependencies, serta validation_rules. `groups` membagi field menjadi identitas, pemakaian, dan perlengkapan untuk form yang lebih mudah digunakan. Pengelompokan tidak memberikan default palsu.

`brand_models` berisi kombinasi merek-varian yang didukung. Pilihan merek/lokasi/transmisi berada pada `features[].options`. Saat merek berubah, kosongkan model dan gunakan daftar varian merek tersebut. Tidak ada endpoint dropdown terpisah.

| Field | Tipe JSON | Wajib | Satuan/ketentuan |
|---|---|---|---|
| brand | string | Ya | Pilihan training |
| model | string | Ya | Varian sesuai brand_models |
| production_year | integer | Ya | Tahun 1886-2026; rentang training diberikan terpisah |
| mileage | integer | Ya | Kilometer utuh, 0-2.000.000 |
| transmission | string | Ya | Pilihan training |
| location | string | Ya | Pilihan training, termasuk Unknown bila tersedia |
| rear_camera, sun_roof, auto_retract_mirror | integer | Ya | Masing-masing 0 atau 1 |
| electric_parking_brake, map_navigator, vehicle_stability_control | integer | Ya | Masing-masing 0 atau 1 |
| keyless_push_start, sports_mode, camera_360_view | integer | Ya | Masing-masing 0 atau 1 |
| power_sliding_door, auto_cruise_control | integer | Ya | Masing-masing 0 atau 1 |
| offered_price | number atau null | Tidak | IDR, positif dan maksimal 1e15; tidak masuk prediktor |

Tahun, kilometer, dan flag menolak string, pecahan, serta boolean sebagai pengganti integer. Body menolak field tidak dikenal dan angka nonfinite. Harga target `price` bukan input. Kategori/kombinasi di luar training ditolak 422; ekstrapolasi numerik yang masih memenuhi batas logis mendapatkan warning.

`optional_fields` mendeskripsikan offered_price. `limits` memberi batas batch/comparison/scenario/pagination/benchmark. `capabilities.fuel_type=false`, `listing_time=false`, dan `prediction_interval=false` berarti atribut/kemampuan tersebut tidak tersedia. Jangan mengirim filter bahan bakar atau membuat grafik tren waktu. API tidak mempunyai data bahan bakar maupun tanggal listing.

## Prediksi tunggal dan batch

POST /predict menerima objek kendaraan lengkap berikut. Contoh diambil dari dataset/model aktual.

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

Contoh response lengkap berikut dihasilkan oleh GET /metadata sebagai preview inference tanpa penyimpanan. POST /predict menggunakan bentuk yang sama dan mengisi ID serta history_saved setelah commit yang berhasil.

```json
{
  "status": "sukses",
  "message": "Prediksi harga berhasil dilakukan",
  "data": {
    "prediction_id": null,
    "prediction_code": "PRD-9ea0305a399940a78015335226ba4f44",
    "predicted_price": 99927600.34022962,
    "currency": "IDR",
    "price_range": null,
    "market_comparison": null,
    "model": {
      "algorithm": "Multiple Linear Regression",
      "version": "1.0.0-e527aa3503cf"
    },
    "warnings": [
      "Rentang prediksi belum dikalibrasi. Hasil adalah estimasi titik harga penawaran historis."
    ],
    "history_saved": false
  },
  "prediksi": 99927600.34022962
}
```

`prediksi` dan `data.predicted_price` berasal dari hasil yang sama. Harga adalah number IDR; frontend memformat Rupiah. `price_range=null` menunjukkan interval belum dikalibrasi. `warnings` harus ditampilkan. `prediction_code` adalah identifier request dan dapat berbeda pada setiap pemanggilan.

POST /predict/batch menerima `{"cars":[<kendaraan lengkap>, ...]}`, minimum 1 dan maksimum 50. Respons `data` berupa array PredictionResult, tanpa alias prediksi tingkat atas. Semua input serta inferensi harus berhasil sebelum penyimpanan dalam satu transaksi. Retry request valid dapat membuat history baru.

## Benchmark harga historis

POST /predict/benchmark menerima `car` berisi kendaraan lengkap, `limit` opsional 1-20 (default 10), dan `bins` opsional 2-50 (default 10). Contoh JavaScript setelah variabel input diisi dari form:

```javascript
const body = {car: input, limit: 10, bins: 10};
const response = await fetch('http://localhost:5001/predict/benchmark', {
  method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)
});
const benchmark = (await response.json()).data;
```

`prediction` berisi hasil pipeline yang sama dengan fitur prediksi. Pembanding memakai merek dan varian yang sama serta tahun produksi dalam ±2. Tidak ada pelonggaran otomatis ke kendaraan berbeda. Urutan kedekatan adalah selisih tahun, kilometer, kecocokan transmisi, kecocokan lokasi, lalu id.

| Field respons | Pemakaian |
|---|---|
| prediction.predicted_price | Estimasi model dalam IDR |
| historical | count, minimum_price, maximum_price, average_price, median_price seluruh kecocokan |
| relative_position | Posisi terhadap rentang historis, persentil empiris, jumlah lebih rendah/sama/lebih tinggi, selisih terhadap median |
| cars | Listing relevan dibatasi limit; similarity menjelaskan kedekatan setiap kendaraan |
| criteria | Kriteria pencocokan, toleransi tahun, urutan ranking, dan cakupan historis |
| visualization.price_distribution.bins | lower/upper/count untuk histogram harga |
| visualization.markers | Harga estimasi, median historis, dan penawaran jika tersedia |
| visualization.scatter.points | id, mileage, price, production_year; x=mileage dan y=price |
| warnings | Pembanding kurang dari lima, kosong, atau pembatasan sampel scatter |

Persentil empiris = `100 × (jumlah harga lebih rendah + 0,5 × jumlah harga sama) / jumlah pembanding`. Nilai ini menunjukkan posisi estimasi dalam sampel pembanding, bukan confidence atau kualitas harga. Selisih terhadap median = estimasi - median; persentase dibagi median × 100.

Statistik dan histogram memakai seluruh kecocokan. Daftar mobil dibatasi 20 dan scatter maksimal 500 dengan urutan kedekatan deterministik. Jika semua harga sama, histogram memiliki satu bin dengan batas bawah/atas yang sama. Bin biasa mencakup batas bawah; batas atas hanya termasuk pada bin terakhir.

Cuplikan statistik/posisi dari respons benchmark aktual untuk input contoh:

```json
{
  "historical": {
    "count": 2,
    "minimum_price": 101000000.0,
    "maximum_price": 107000000.0,
    "average_price": 104000000.0,
    "median_price": 104000000.0
  },
  "relative_position": {
    "status": "below_minimum",
    "percentile_rank": 0.0,
    "below_count": 0,
    "equal_count": 0,
    "above_count": 2,
    "difference_from_median": -4072399.6597703844,
    "difference_percentage_from_median": -3.9157689036253696,
    "method": "100 × (jumlah harga lebih rendah + 0,5 × jumlah harga sama) / jumlah pembanding"
  },
  "criteria": {
    "brand": "Daihatsu",
    "model": "AYLA X 1.2",
    "year_tolerance": 2,
    "ranking": [
      "year_distance",
      "mileage_distance",
      "transmission_match",
      "location_match",
      "id"
    ],
    "scope": "Harga penawaran listing historis, tanpa pelonggaran otomatis."
  },
  "warnings": [
    "Pembanding kurang dari lima listing; statistik kurang mewakili variasi kendaraan."
  ]
}
```

Jika tidak ada pembanding, count=0, statistik dan relative_position=null, cars/points/bins kosong, serta warning disediakan. Estimasi model tetap tersedia. Benchmark tidak menyimpan history. Frontend dapat memakai hasil benchmark sebagai estimasi pada layar analisis; tidak perlu memanggil predict lagi kecuali pengguna ingin menyimpan hasil. Jangan menganggap grafik actual-predicted sebagai pengganti grafik posisi harga pengguna ini.

## Perbandingan mobil dan penawaran

POST /compare menerima `cars`: 2-5 kendaraan lengkap, atau satu kendaraan dengan offered_price wajib. Penawaran opsional untuk perbandingan beberapa kendaraan.

`data.cars` memuat input, result, difference_from_first, dan difference_percentage_from_first. Index referensi adalah 0. Selisih antarkendaraan = estimasi kendaraan - estimasi pertama; persentase dibagi estimasi pertama - 100. Input lengkap membuat frontend dapat membandingkan spesifikasi.

Jika offered_price tersedia, result.market_comparison memuat offered_price, difference, difference_percentage, dan status. Selisih penawaran = offered_price - estimasi. Persentase = selisih / estimasi × 100. Status above_estimate/below_estimate mengikuti tanda selisih; equal_to_estimate berarti nol persis. Tidak ada ambang kategori mendekati dan tidak ada klaim harga benar/salah.

highest_estimate_index dan lowest_estimate_index menunjuk estimasi tertinggi/terendah. Jika seri, index pertama dipilih. visualization memiliki labels dan dua series (Estimasi/Penawaran) untuk grouped bar chart, dengan null jika penawaran tidak diisi. Perbandingan tidak menyimpan history.

## Simulasi harga

POST /simulate menerima baseline lengkap dan tepat satu dari:

- changes: satu objek perubahan spesifikasi, minimum satu field.
- scenarios: 1-10 objek berisi name dan changes.

```javascript
const body = {
  baseline: input,
  scenarios: [
    {name: 'Kilometer bertambah', changes: {mileage: input.mileage + 5000}},
    {name: 'Tahun lebih baru', changes: {production_year: input.production_year + 1}}
  ]
};
```

Semua perubahan divalidasi ulang sebagai CarInput, termasuk kategori dan pasangan merek-varian. offered_price serta price tidak boleh menjadi perubahan spesifikasi. Hasil memuat baseline, scenarios[].result, difference, dan difference_percentage terhadap baseline. visualization.labels/prices siap untuk bar chart. Simulasi menunjukkan perubahan estimasi model, tanpa pembuktian sebab-akibat dan tanpa history.

## Eksplorasi dan filter bersama

GET /cars, /analytics/summary, /analytics/distributions, serta /analytics/relationships memakai filter berikut:

| Parameter | Tipe | Makna |
|---|---|---|
| q | string 1-160 | Cari teks merek, model, atau lokasi; persen/underscore diperlakukan literal |
| brand, model | string | Filter kategori tepat |
| transmission, location | string | Filter kategori tepat |
| production_year_min/max | integer | Batas tahun inklusif |
| mileage_min/max | integer | Batas kilometer inklusif |
| price_min/max | number | Batas harga IDR inklusif |

Minimum tidak boleh melampaui maksimum. Filter kategori historis yang tidak ditemukan menghasilkan data kosong. Tidak ada parameter bahan bakar. Gunakan parameter yang terdokumentasi; query lain bukan filter yang didukung.

GET /cars menambahkan page (default 1), limit (default 20, maksimum 100), sort_by (id/brand/model/production_year/mileage/price), serta sort_order (asc/desc). Sorting default id asc, dengan id sebagai pembeda deterministik. data berisi listing termasuk source_data; pagination menjelaskan total hasil filter. GET /cars/{id} membutuhkan integer positif dan mengembalikan satu record; ID tidak ditemukan menghasilkan 404. Tidak ada fungsi marketplace atau transaksi jual beli.

## Analisis harga historis

GET /analytics/summary mengembalikan total_cars, jumlah merek/model/lokasi, average_price, median_price, minimum_price, maximum_price, average_mileage, year_min/max, most_listed_brands, scope, notes, dan filters. Nilai harga dalam IDR. Catatan menjelaskan keterbatasan sumber dan kohort tahun.

GET /analytics/distributions menerima filter bersama ditambah group_by (brand/model/production_year/transmission/location), bins 2-50, page, dan limit. data.groups berisi category/count/average_price/minimum_price/maximum_price. data.pagination hanya membatasi groups; price_distribution memakai semua hasil filter. Frekuensi/count menyediakan distribusi merek/tahun dan rata-rata harga tiap kelompok tanpa endpoint per kategori.

GET /analytics/relationships menerima filter bersama, x=mileage atau production_year, serta limit 1-500. data.scatter memuat points, sample_limit, sampling, x, dan y=price. Sampel berurutan hash sumber deterministik. data.correlations memuat features dan matrix Pearson untuk production_year, mileage, price. Korelasi yang tidak terdefinisi bernilai null. Data kosong menghasilkan array titik kosong, bukan angka dummy.

Statistik ini adalah pola listing historis. Tahun produksi bukan waktu pencatatan harga dan tidak boleh ditampilkan sebagai tren harga pasar sepanjang waktu.

## Riwayat prediksi

GET /predictions/history menerima page/limit dan filter:

| Parameter | Makna |
|---|---|
| q | Cari prediction_code atau teks merek/model pada snapshot |
| brand, model | Kategori snapshot tepat |
| model_version | Versi model yang digunakan |
| created_from, created_to | Timestamp ISO 8601 inklusif; ber-offset dikonversi UTC, tanpa offset dianggap UTC |
| price_min, price_max | Batas hasil estimasi IDR inklusif |

Daftar terbaru dahulu. pagination.total menghitung seluruh hasil filter. summary berisi average_prediction, minimum_prediction, maximum_prediction, dan average_offered_price atas seluruh hasil filter, bukan hanya halaman aktif. Hasil kosong memberikan data=[] dan nilai ringkasan null.

GET /predictions/history/{id} mengembalikan snapshot input_data, predicted_price, offered_price, selisih, model_version_id, result_metadata.model, serta created_at UTC. Tabel aktual bernama prediction_histories. Riwayat bersifat global untuk aplikasi, bukan per akun.

## Dataset dan evaluasi model

GET /dataset menggabungkan identitas sumber, raw_rows/raw_columns, clean_rows, attributes, features, target, training_rows/testing_rows/split, missing_before/after, duplicates_before/after, outliers_iqr, cleaning, category_normalization, statistik numerik, serta asumsi satuan. source_url, license, dan collection_period tetap null jika belum terverifikasi. GET /dataset/dictionary memberi original/name/data_type/description/unit/missing/unique/role seluruh atribut.

GET /model memuat identitas, algoritma LinearRegression, versi aktif dalam memori, waktu training, jumlah/daftar fitur, target, split, preprocessing, initial_features, feature_selection, feature_types, dependency, dan limitations. include_versions=true menambahkan maksimum 100 registered_versions dari MySQL. Default tidak membutuhkan query database.

GET /model/evaluation memuat version, train, test, baseline, cross_validation, selected_configuration, test_only_categories, groups_disjoint, interval, deployment_support, visualization, dan interpretation. Tidak ada alias training_metrics/testing_metrics atau metrik R² individual yang berulang.

visualization.actual_vs_predicted dan residual_histogram menyediakan grafik evaluasi. model_comparison menyediakan CV konfigurasi; prediction_samples menyediakan contoh test dengan input/error; by_brand dan design_matrix memuat diagnostik. R² menjelaskan variasi relatif terhadap rata-rata data evaluasi, bukan persentase akurasi. MAE/RMSE menggunakan IDR.

Metrik test utama mencakup seluruh 122 observasi. deployment_support memisahkan 100 observasi didukung API, 22 observasi tidak didukung (81,97% didukung), dan metrik subset tersebut. Kategori baru tetap ditolak API. Subset bukan pengganti seluruh test.

GET /model/coefficients memuat intercept, coefficients, encoder_categories, reference_categories, feature_scales, dan interpretation. Numerik memakai satu simpangan baku training; kategori memakai indikator one-hot. One-hot lengkap dan multikolinearitas membatasi interpretasi individual. Koefisien tidak disebut feature importance bawaan dan tidak menunjukkan sebab-akibat.

## Status, CORS, dan alur antarmuka

GET /health memeriksa API, model, dan SELECT 1 MySQL. Jika seluruhnya siap, data.components bernilai true, healthy=true, serta model_version tersedia. Jika ada komponen gagal, HTTP 503 dengan error.details berisi hasil pemeriksaan komponen. Tidak ada password, URL koneksi lengkap, isi .env, atau training dalam health check.

CORS_ORIGINS default http://localhost:3000,http://localhost:5173, dengan metode GET/POST dan header Content-Type. Restart backend setelah konfigurasi berubah. OpenAPI dihasilkan dari router/Pydantic, tanpa file schema duplikat.

Alur layar: health - metadata - form - predict bila ingin menyimpan atau benchmark untuk analisis historis - grafik/hasil - compare/simulate bila dibutuhkan - riwayat. Eksplorasi, analitik, dataset, dan evaluasi menggunakan endpoint masing-masing. Tampilkan loading, hasil kosong, validasi 422, komponen gagal 503, serta seluruh warnings. UI/UX dan live demo web lengkap belum termasuk pekerjaan backend ini.

## Perubahan kontrak dari struktur lama

Daftar berikut adalah panduan migrasi; endpoint lama sudah tidak aktif dan tidak dipertahankan sebagai alias.

| Kemampuan lama | Kontrak pengganti |
|---|---|
| Similar cars | POST /predict/benchmark, mencakup cars dan similarity |
| Market-price comparison terpisah | POST /compare dengan satu cars yang memiliki offered_price |
| Simulasi beberapa skenario terpisah | POST /simulate dengan scenarios |
| Overview dan market insights | GET /analytics/summary |
| Histogram dan grup merek/model/tahun/transmisi/lokasi | GET /analytics/distributions dengan group_by |
| Mileage scatter dan korelasi | GET /analytics/relationships |
| Ringkasan history terpisah | summary pada GET /predictions/history |
| Summary dan quality dataset | GET /dataset |
| Dataset features/dictionary | GET /dataset/dictionary |
| Info, features, dan versions model | GET /model, include_versions=true bila memerlukan MySQL |
| Metrics dan evaluation model | GET /model/evaluation |
| Dropdown, rentang, dan metadata terpisah | GET /metadata |
| Root info serta health per komponen | GET /health |

Dua JSON model tetap utuh untuk reproduksi eksperimen. Penyederhanaan alias dilakukan pada penyajian API. Notebook, tests, README, dan panduan ini memakai kontrak baru.
