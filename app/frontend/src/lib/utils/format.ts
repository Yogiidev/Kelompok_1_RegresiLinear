export const money = (n: number | null | undefined) =>
  n == null
    ? '—'
    : new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
      }).format(n);
export const number = (n: number | null | undefined, digits = 0) =>
  n == null ? '—' : new Intl.NumberFormat('id-ID', { maximumFractionDigits: digits }).format(n);
export const compact = (n: number) =>
  Math.abs(n) >= 1e9
    ? `${number(n / 1e9, 1)} miliar`
    : Math.abs(n) >= 1e6
      ? `${number(n / 1e6, 1)} juta`
      : number(n);
export const percent = (n: number | null | undefined) => (n == null ? '—' : `${number(n, 2)}%`);
export const date = (v: string) =>
  new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(v));
export const position = (v: string) =>
  ({
    above_estimate: 'Di atas estimasi',
    below_estimate: 'Di bawah estimasi',
    equal_to_estimate: 'Sama dengan estimasi',
    below_minimum: 'Di bawah rentang historis',
    above_maximum: 'Di atas rentang historis',
    within_range: 'Dalam rentang historis',
  })[v] ?? v;
export const labels: Record<string, string> = {
  brand: 'Merek',
  model: 'Model & varian',
  production_year: 'Tahun produksi',
  mileage: 'Jarak tempuh',
  transmission: 'Transmisi',
  location: 'Lokasi',
  rear_camera: 'Kamera belakang',
  sun_roof: 'Sunroof',
  auto_retract_mirror: 'Spion lipat otomatis',
  electric_parking_brake: 'Rem parkir elektrik',
  map_navigator: 'Navigasi peta',
  vehicle_stability_control: 'Kontrol stabilitas',
  keyless_push_start: 'Tombol start',
  sports_mode: 'Mode sport',
  camera_360_view: 'Kamera 360°',
  power_sliding_door: 'Pintu geser elektrik',
  auto_cruise_control: 'Cruise control',
  offered_price: 'Harga penawaran',
  price: 'Harga historis',
  monthly_instalment: 'Cicilan bulanan',
  plate_type: 'Paritas plat',
  source_record_hash: 'Hash sumber',
  vehicle_group: 'Kelompok kendaraan',
};
