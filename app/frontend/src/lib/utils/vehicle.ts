import type { Draft, Metadata, Vehicle } from '#lib/types.js';
export function validateVehicle(
  draft: Draft,
  meta: Metadata,
): { value: Vehicle | null; errors: Record<string, string> } {
  const clean: Draft = {};
  const errors: Record<string, string> = {};
  for (const f of meta.features) {
    const v = draft[f.name];
    if (v === undefined || v === null || v === '') {
      errors[f.name] = 'Field ini wajib diisi.';
      continue;
    }
    if (f.data_type === 'integer') {
      if (typeof v !== 'number' || !Number.isFinite(v) || !Number.isInteger(v))
        errors[f.name] = 'Gunakan angka bulat.';
      else if (
        (f.min_value !== null && v < f.min_value) ||
        (f.max_value !== null && v > f.max_value)
      )
        errors[f.name] = 'Nilai di luar batas yang diizinkan.';
    }
    if (f.options.length && !f.options.includes(v)) errors[f.name] = 'Pilih nilai yang tersedia.';
    clean[f.name] = v;
  }
  if (
    draft.brand &&
    draft.model &&
    !meta.brand_models[String(draft.brand)]?.includes(String(draft.model))
  )
    errors.model = 'Pilih varian yang sesuai dengan merek.';
  if (
    draft.offered_price !== undefined &&
    draft.offered_price !== null &&
    draft.offered_price !== ''
  ) {
    const v = Number(draft.offered_price);
    if (!Number.isFinite(v) || v <= 0 || v > 1e15)
      errors.offered_price = 'Harga penawaran harus positif dan maksimal 1e15.';
    else clean.offered_price = v;
  }
  return { value: Object.keys(errors).length ? null : (clean as Vehicle), errors };
}
