# AutoValue Frontend

Antarmuka analisis dan estimasi harga kendaraan untuk FastAPI AutoValue. Frontend menggunakan tujuh menu utama, sembilan halaman termasuk detail, dan seluruh 19 endpoint backend. Tidak ada server API SvelteKit, database frontend, autentikasi, atau model prediksi lokal.

## Teknologi dan desain

- svelte: 5.60.2
- @sveltejs/kit: 3.5.0
- typescript: 6.0.3
- tailwindcss: 4.3.5
- @lucide/svelte: 1.88.0
- echarts: 6.1.0
- vite: 8.4.1

Komponen fondasi dibuat melalui shadcn-svelte 1.8.2 (style Nova/Bits UI), kemudian dikustomisasi untuk AutoValue. Font Manrope digunakan untuk heading dan Inter untuk isi. Fontsource menyediakan aset font lokal. Fetch API, AbortController, state/runes Svelte 5, serta Apache ECharts dipakai tanpa state manager atau chart library tambahan.

Palet Graphite–Ivory–Emerald didefinisikan di src/app.css. Light mode adalah default; dark mode dan pilihan sidebar disimpan sebagai preferensi lokal. Tata letak memakai garis pemisah, bidang datar, radius kecil, dan angka tabular. Logo geometris SVG tidak memakai gambar stok.

## Persyaratan dan instalasi

Gunakan Node.js yang memenuhi engines Vite yang terkunci dalam package-lock.json; lingkungan ini memakai Node 26.13.1 dan npm 11.20.0. Backend Python/MySQL harus tersedia. Semua versi dependency langsung dikunci, dan npm ci mereproduksi lockfile.

```powershell
cd "D:\Semester 7\Data Science\Kelompok_1_RegresiLinear\app\frontend"
npm ci
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
npm run dev
```

Frontend development memakai port 5173 secara strict. .env lokal yang tersedia berisi:

```dotenv
PUBLIC_API_BASE_URL=http://localhost:5001
```

Konfigurasi hanya berisi alamat API publik, tanpa kredensial MySQL. SvelteKit 3 mendeklarasikan variabel melalui src/env.ts dan membacanya dari $app/env/public. Nilai diikat saat build; ubah environment lalu restart/rebuild apabila alamat API berubah. Konfigurasi SvelteKit dan adapter berada pada vite.config.ts. Subpath import #lib mengikuti konfigurasi SvelteKit 3. Tidak ada svelte.config.js legacy.

## Menjalankan aplikasi lokal

Aktifkan MySQL port 3306 melalui Laragon. Terminal pertama untuk backend:

```powershell
cd "D:\Semester 7\Data Science\Kelompok_1_RegresiLinear"
.\.venv\Scripts\Activate.ps1
python -m app.main
```

Terminal kedua untuk frontend:

```powershell
cd "D:\Semester 7\Data Science\Kelompok_1_RegresiLinear\app\frontend"
npm run dev
```

Buka http://localhost:5173. Backend http://localhost:5001 dan Swagger http://localhost:5001/docs. CORS backend sudah mengizinkan localhost:5173. Gunakan Ctrl+C pada terminal masing-masing untuk menghentikan server.

Frontend menggunakan database aplikasi sesuai .env backend. Data riwayat kosong ditampilkan sebagai keadaan kosong; tidak dibuat data contoh. Tombol Gunakan Contoh hanya mengisi form dari metadata backend, lalu request pengguna tetap menjalankan model aktual.

## Build dan hosting

```powershell
npm run check
npm run build
npm run preview
```

Adapter static menghasilkan folder build/ dengan index.html sebagai SPA fallback. Preview menggunakan port 5173. Seluruh request data tetap menuju FastAPI. Untuk static hosting, arahkan route yang tidak cocok dengan file ke index.html agar refresh /cars/1 dan /history/1 tetap berfungsi. Contoh Nginx untuk folder build:

```nginx
location / {
    try_files $uri $uri/ /index.html;
}
```

Saat diakses dari host lain, PUBLIC_API_BASE_URL harus menunjuk alamat FastAPI yang dapat dijangkau browser dan origin frontend perlu sesuai konfigurasi CORS backend. Pekerjaan ini tidak memublikasikan aplikasi ke hosting eksternal.

## Halaman, fitur, dan endpoint

| Halaman | Fitur backend | Endpoint |
|---|---|---|
| / | Analisis Harga Pasar | GET /analytics/summary, /analytics/distributions, /analytics/relationships |
| /prediction | Prediksi Harga Mobil, Benchmark Harga Historis | POST /predict, /predict/batch, /predict/benchmark |
| /comparison | Perbandingan Mobil | POST /compare |
| /simulation | Simulasi Harga | POST /simulate |
| /cars | Eksplorasi Data Mobil | GET /cars |
| /cars/[id] | Eksplorasi Data Mobil | GET /cars/{id} |
| /history | Riwayat Prediksi | GET /predictions/history |
| /history/[id] | Riwayat Prediksi | GET /predictions/history/{id} |
| /model | Informasi Dataset, Evaluasi Model | GET /dataset, /dataset/dictionary, /model, /model/evaluation, /model/coefficients |
| Application shell dan form bersama | Integrasi dan Status Sistem | GET /metadata, /health |

Dengan dua endpoint global, seluruh 19 endpoint dan 10 fitur tercakup. Tidak ada penggunaan endpoint lama atau prefix /api. Detail kendaraan/riwayat adalah subhalaman, sehingga navigasi utama tetap tujuh menu.

## Struktur source

```text
app/frontend/
├── static/
│   ├── favicon.svg
│   └── brand/logo.svg
├── src/
│   ├── app.html
│   ├── app.css
│   ├── env.ts
│   ├── lib/
│   │   ├── api/client.ts
│   │   ├── types.ts
│   │   ├── utils.ts
│   │   ├── utils/
│   │   │   ├── format.ts
│   │   │   └── vehicle.ts
│   │   ├── state/
│   │   │   ├── app.svelte.ts
│   │   │   └── resource.svelte.ts
│   │   └── components/
│   │       ├── charts/       BaseChart dan options ECharts
│   │       ├── layout/       AppShell
│   │       ├── prediction/   HistoricalBenchmark
│   │       ├── shared/       PageHeader, Feedback, Tabs, Metrics, Pagination, FilterDialog
│   │       ├── vehicle/      VehicleForm, VehicleField, VehicleQueue, VehicleSummary, Specifications
│   │       └── ui/           Komponen shadcn-svelte yang digunakan
│   └── routes/
│       ├── +layout.ts
│       ├── +layout.svelte
│       ├── +page.svelte
│       ├── +error.svelte
│       ├── prediction/+page.svelte
│       ├── comparison/+page.svelte
│       ├── simulation/+page.svelte
│       ├── cars/+page.svelte
│       ├── cars/[id]/+page.svelte
│       ├── history/+page.svelte
│       ├── history/[id]/+page.svelte
│       └── model/+page.svelte
├── vite.config.ts
├── tsconfig.json
├── components.json
├── .prettierrc.json
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

Git mengecualikan folder .venv/, venv/, dan node_modules/. Dependensi frontend dipasang ulang dengan npm ci dari package.json dan package-lock.json yang tetap disertakan di Git. .svelte-kit/, build/, dan .env dapat disertakan saat git add. Pertahankan node_modules/ dan .env secara lokal agar aplikasi siap dijalankan. build/ dapat dibuat ulang; hapus .svelte-kit/ hanya ketika server frontend berhenti. Subkomponen UI berasal dari shadcn-svelte dan hanya menyertakan komponen yang dipakai aplikasi beserta dependensinya.

## Kontrak dan state

Satu API client bertipe berada pada src/lib/api/client.ts, dengan pengelompokan prediction, benchmark, comparison, simulation, cars, analytics, history, dataset, model, dan system. Client memvalidasi envelope serta bentuk data utama, memformat query, menangani error HTTP/network/kontrak, dan membatalkan request yang sudah tidak relevan. Tidak ada retry otomatis untuk POST.

Metadata dimuat satu kali per sesi aplikasi dan dapat dicoba ulang jika gagal. VehicleForm mengikuti features/groups, rentang nilai, required field, pilihan kategori, dan brand_models. Ketika merek berubah, varian dikosongkan. Seluruh 17 input harus diisi; fitur biner tidak diberi default palsu. offered_price hanya input opsional untuk perbandingan.

Tema/sidebar disimpan di localStorage. Draft kendaraan lintas halaman berada di memori dan dibawa melalui aksi eksplisit dari prediksi/detail. Filter dan pagination memakai URL, sehingga kembali dari detail mempertahankan konteks pencarian. Data API tidak disimpan sebagai fallback di localStorage.

Status diperiksa saat aplikasi dibuka dan setiap 60 detik, dengan pemeriksaan ulang manual. HTTP 503 dengan detail komponen ditampilkan sebagai sebagian layanan bermasalah. Health dan metadata tidak mengungkap kredensial.

## Prediksi dan transaksi

Prediksi tunggal memanggil /predict, kemudian /predict/benchmark. Hasil prediksi tetap tersedia ketika benchmark gagal. Retry benchmark hanya menjalankan endpoint benchmark. Prediksi batch memanggil /predict/batch sekali untuk seluruh antrean. Perbandingan dan simulasi memakai endpoint masing-masing, bukan menghitung harga di browser.

history_saved hanya ditampilkan berhasil jika backend mengonfirmasi commit. Gangguan koneksi setelah submit dapat membuat status commit tidak diketahui; pengguna diarahkan memeriksa riwayat sebelum mengulangi POST. Benchmark/compare/simulate tidak membuat history.

Data historis yang tidak memenuhi kategori model tetap dapat dieksplorasi. Aksi inferensi langsung pada detail hanya aktif bila metadata memvalidasi spesifikasi; pengguna dapat membawa data ke form untuk diperbaiki tanpa mengirim request otomatis.

## Visualisasi

Seluruh grafik memakai tema ECharts AutoValue, tooltip, label/satuan, dan ResizeObserver. Instance dibuat setelah ukuran elemen tersedia, diperbarui tanpa inisialisasi berulang, serta dibersihkan saat komponen dilepas. prefers-reduced-motion dihormati dan grafik memiliki deskripsi aksesibel berbahasa Indonesia serta konteks/tabel pendamping.

- Dashboard: histogram harga, harga rata-rata menurut merek, komposisi merek/tahun, scatter kilometer–harga, serta heatmap korelasi.
- Benchmark: histogram pada sumbu harga numerik dengan marker estimasi/median/penawaran, scatter pembanding, statistik dan daftar kendaraan aktual. Pembanding kosong tidak menghasilkan grafik dummy.
- Perbandingan: grouped horizontal bar untuk estimasi dan penawaran.
- Simulasi: baseline dan harga skenario.
- Evaluasi: actual vs predicted dengan garis ideal, residual vs estimasi, distribusi residual, serta MAE/RMSE training/testing/baseline. CV ditampilkan dalam tabel.
- Koefisien: diverging bar dari koefisien dengan nilai absolut tertinggi dan tabel searchable seluruh koefisien.

Harga memakai Intl.NumberFormat id-ID. Persentase/angka hanya diformat untuk tampilan, tidak mengubah nilai request. Timestamp UTC dari API ditampilkan dalam zona perangkat; filter waktu mengirim ISO UTC.

## Responsivitas dan aksesibilitas

Desktop memakai sidebar dan layout dua kolom pada tugas form. Pada tablet sidebar menjadi ringkas dan kolom berkurang. Mobile memakai navigation dialog dengan pengelolaan fokus, form satu kolom utama, tabel dengan scroll terkontrol, serta dialog filter. Lebar 1440, 1280, 1024, 768, dan 390 px diperiksa melalui browser.

Kontrol memiliki label, focus state, validasi inline, serta feedback loading/error/empty. Combobox, tabs, dialog, popover, dan tooltip memakai komponen headless aksesibel. Status tidak dibedakan melalui warna saja. Light/dark mode dan preferensi gerak digunakan secara konsisten.

## Pemeriksaan

```powershell
npm run check
npm run build
```

npm run format merapikan source menggunakan Prettier dan plugin Svelte. Versi serta lockfile dipertahankan untuk reproduksi.

## Batasan Data Science dan akademik

Seluruh metrik, prediksi, kategori, statistik, dan data grafik mengikuti backend. R² bukan persentase akurasi. Koefisien bukan feature importance bawaan dan tidak membuktikan sebab-akibat. Cakupan API dan performa seluruh testing dipisahkan. Interval prediksi belum dikalibrasi; rentang historis bukan confidence interval.

URL sumber asli, lisensi, periode pengumpulan, dan asumsi kilometer dikali 1.000 tetap ditampilkan sesuai status verifikasinya. Tidak ada bahan bakar, tanggal listing, kondisi fisik, atau data pasar real-time yang dibuat di frontend.

Enam tahap CRISP-DM dirangkum dari notebook aktual. Svelte adalah pilihan frontend alternatif untuk arsitektur REST API Jalur B, bukan framework yang disebut secara eksplisit dalam contoh modul; persetujuan akademik mengikuti ketentuan pengampu. Uji presentasi resmi dan deployment publik tidak termasuk verifikasi lokal.

Referensi konfigurasi: https://svelte.dev/docs/kit, https://www.shadcn-svelte.com/docs, https://echarts.apache.org/handbook/en/get-started/.
