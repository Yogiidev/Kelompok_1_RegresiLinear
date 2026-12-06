import { PUBLIC_API_BASE_URL } from '$app/env/public';
import type {
  Envelope,
  Listing,
  Vehicle,
  Metadata,
  Health,
  Prediction,
  PredictionEnvelope,
  Car,
  Histories,
  History,
  Summary,
  Distributions,
  Relationships,
  Benchmark,
  Comparison,
  Scenario,
  Simulation,
  Dataset,
  Dictionary,
  ModelInfo,
  Evaluation,
  Coefficients,
  Query,
} from '#lib/types.js';
export const API_BASE = PUBLIC_API_BASE_URL.replace(/\/$/, '');
export const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
export class ApiError extends Error {
  constructor(
    message: string,
    public status = 0,
    public details: unknown[] = [],
  ) {
    super(message);
    this.name = 'ApiError';
  }
  fields(index?: number): Record<string, string> {
    const result: Record<string, string> = {};
    for (const item of this.details)
      if (isRecord(item) && Array.isArray(item.location)) {
        const loc = item.location;
        if (index !== undefined && loc.includes('cars') && loc[loc.indexOf('cars') + 1] !== index)
          continue;
        const key = String(loc[loc.length - 1]);
        const kind = String(item.type ?? '');
        result[key] = kind.includes('missing')
          ? 'Lengkapi field ini.'
          : kind.includes('int')
            ? 'Gunakan angka bulat.'
            : kind.includes('greater') || kind.includes('less')
              ? 'Nilai berada di luar batas yang diizinkan.'
              : String(item.message ?? 'Periksa nilai input.');
      }
    return result;
  }
}
export const errorText = (e: unknown) =>
  e instanceof ApiError ? e.message : 'Permintaan belum berhasil. Silakan coba lagi.';
function validData(path: string, data: unknown): boolean {
  const route = path
    .replace(/\/cars\/[^/]+$/, '/cars/{id}')
    .replace(/\/predictions\/history\/[^/]+$/, '/predictions/history/{id}');
  if (['/cars', '/predictions/history', '/dataset/dictionary', '/predict/batch'].includes(route))
    return Array.isArray(data) && data.every(isRecord);
  if (!isRecord(data)) return false;
  const shape: Record<
    string,
    { numbers?: string[]; arrays?: string[]; objects?: string[]; strings?: string[] }
  > = {
    '/predict': { numbers: ['predicted_price'], objects: ['model'], arrays: ['warnings'] },
    '/predict/benchmark': {
      objects: ['prediction', 'historical', 'visualization', 'criteria'],
      arrays: ['cars', 'warnings'],
    },
    '/compare': {
      arrays: ['cars'],
      objects: ['visualization'],
      numbers: ['highest_estimate_index', 'lowest_estimate_index'],
    },
    '/simulate': { objects: ['baseline', 'visualization'], arrays: ['scenarios'] },
    '/cars/{id}': {
      numbers: ['id', 'price', 'mileage'],
      strings: ['brand', 'model'],
      objects: ['source_data'],
    },
    '/predictions/history/{id}': {
      numbers: ['id', 'predicted_price'],
      objects: ['input_data', 'result_metadata'],
      strings: ['created_at'],
    },
    '/analytics/summary': {
      numbers: ['total_cars', 'brands', 'models'],
      arrays: ['most_listed_brands', 'notes'],
    },
    '/analytics/distributions': {
      arrays: ['groups'],
      objects: ['pagination', 'price_distribution'],
    },
    '/analytics/relationships': { objects: ['scatter', 'correlations'] },
    '/dataset': {
      numbers: ['raw_rows', 'raw_columns', 'clean_rows'],
      arrays: ['features'],
      objects: ['missing_before', 'missing_after', 'cleaning', 'outliers_iqr'],
    },
    '/model': {
      numbers: ['feature_count', 'training_rows', 'testing_rows'],
      strings: ['algorithm', 'version'],
      arrays: ['features', 'feature_selection', 'limitations'],
    },
    '/model/evaluation': {
      objects: [
        'train',
        'test',
        'baseline',
        'visualization',
        'deployment_support',
        'cross_validation',
      ],
      arrays: ['interpretation'],
    },
    '/model/coefficients': {
      numbers: ['intercept'],
      arrays: ['coefficients'],
      objects: ['feature_scales'],
    },
    '/metadata': {
      arrays: ['features', 'optional_fields'],
      objects: ['groups', 'limits', 'brand_models', 'examples'],
    },
    '/health': { objects: ['components'] },
  };
  const spec = shape[route];
  if (!spec) return false;
  return (
    (spec.numbers ?? []).every((k) => typeof data[k] === 'number' && Number.isFinite(data[k])) &&
    (spec.arrays ?? []).every((k) => Array.isArray(data[k])) &&
    (spec.objects ?? []).every((k) => isRecord(data[k])) &&
    (spec.strings ?? []).every((k) => typeof data[k] === 'string')
  );
}
async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  query: Query = {},
  signal?: AbortSignal,
): Promise<T> {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(query))
    if (v !== undefined && v !== null && v !== '') params.set(k, String(v));
  const url = `${API_BASE}${path}${params.size ? '?' + params : ''}`;
  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: signal
        ? AbortSignal.any([signal, AbortSignal.timeout(25000)])
        : AbortSignal.timeout(25000),
    });
  } catch (e) {
    if (signal?.aborted) throw e;
    throw new ApiError('Layanan tidak dapat dihubungi. Periksa backend dan koneksi Anda.');
  }
  let value: unknown;
  try {
    value = await response.json();
  } catch {
    throw new ApiError('Format respons layanan tidak dapat dibaca.', response.status);
  }
  if (!response.ok) {
    const err = isRecord(value) ? value.error : undefined;
    throw new ApiError(
      isRecord(value) && typeof value.message === 'string'
        ? value.message
        : 'Layanan belum dapat memproses permintaan.',
      response.status,
      isRecord(err) && Array.isArray(err.details) ? err.details : [],
    );
  }
  if (
    !isRecord(value) ||
    value.status !== 'sukses' ||
    !validData(path, value.data) ||
    (('/cars' === path || '/predictions/history' === path) && !isRecord(value.pagination))
  )
    throw new ApiError('Respons layanan tidak sesuai kontrak AutoValue.', response.status);
  return value as T;
}
export const api = {
  prediction: {
    single: (car: Vehicle) => request<PredictionEnvelope>('POST', '/predict', car),
    batch: (cars: Vehicle[]) => request<Envelope<Prediction[]>>('POST', '/predict/batch', { cars }),
  },
  benchmark: {
    run: (car: Vehicle, signal?: AbortSignal) =>
      request<Envelope<Benchmark>>(
        'POST',
        '/predict/benchmark',
        { car, limit: 10, bins: 10 },
        {},
        signal,
      ),
  },
  comparison: {
    run: (cars: Vehicle[]) => request<Envelope<Comparison>>('POST', '/compare', { cars }),
  },
  simulation: {
    run: (baseline: Vehicle, scenarios: Scenario[]) =>
      request<Envelope<Simulation>>('POST', '/simulate', { baseline, scenarios }),
  },
  cars: {
    list: (q: Query, signal?: AbortSignal) =>
      request<Listing<Car>>('GET', '/cars', undefined, q, signal),
    detail: (id: string, signal?: AbortSignal) =>
      request<Envelope<Car>>('GET', `/cars/${encodeURIComponent(id)}`, undefined, {}, signal),
  },
  analytics: {
    summary: (q: Query = {}, signal?: AbortSignal) =>
      request<Envelope<Summary>>('GET', '/analytics/summary', undefined, q, signal),
    distributions: (q: Query = {}, signal?: AbortSignal) =>
      request<Envelope<Distributions>>('GET', '/analytics/distributions', undefined, q, signal),
    relationships: (q: Query = {}, signal?: AbortSignal) =>
      request<Envelope<Relationships>>('GET', '/analytics/relationships', undefined, q, signal),
  },
  history: {
    list: (q: Query, signal?: AbortSignal) =>
      request<Histories>('GET', '/predictions/history', undefined, q, signal),
    detail: (id: string, signal?: AbortSignal) =>
      request<Envelope<History>>(
        'GET',
        `/predictions/history/${encodeURIComponent(id)}`,
        undefined,
        {},
        signal,
      ),
  },
  dataset: {
    info: (signal?: AbortSignal) =>
      request<Envelope<Dataset>>('GET', '/dataset', undefined, {}, signal),
    dictionary: (signal?: AbortSignal) =>
      request<Envelope<Dictionary[]>>('GET', '/dataset/dictionary', undefined, {}, signal),
  },
  model: {
    info: (versions = false, signal?: AbortSignal) =>
      request<Envelope<ModelInfo>>(
        'GET',
        '/model',
        undefined,
        { include_versions: versions },
        signal,
      ),
    evaluation: (signal?: AbortSignal) =>
      request<Envelope<Evaluation>>('GET', '/model/evaluation', undefined, {}, signal),
    coefficients: (signal?: AbortSignal) =>
      request<Envelope<Coefficients>>('GET', '/model/coefficients', undefined, {}, signal),
  },
  system: {
    metadata: (signal?: AbortSignal) =>
      request<Envelope<Metadata>>('GET', '/metadata', undefined, {}, signal),
    health: (signal?: AbortSignal) =>
      request<Envelope<Health>>('GET', '/health', undefined, {}, signal),
  },
};
