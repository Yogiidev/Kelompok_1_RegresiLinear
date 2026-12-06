export type Draft = Record<string, string | number | null | undefined>;
export interface Vehicle extends Draft {
  brand: string;
  model: string;
  production_year: number;
  mileage: number;
  transmission: string;
  location: string;
  rear_camera: number;
  sun_roof: number;
  auto_retract_mirror: number;
  electric_parking_brake: number;
  map_navigator: number;
  vehicle_stability_control: number;
  keyless_push_start: number;
  sports_mode: number;
  camera_360_view: number;
  power_sliding_door: number;
  auto_cruise_control: number;
  offered_price?: number | null;
}
export interface Envelope<T> {
  status: 'sukses';
  message: string;
  data: T;
}
export interface Pagination {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
}
export interface Listing<T> extends Envelope<T[]> {
  pagination: Pagination;
}
export interface Feature {
  name: string;
  label: string;
  description: string;
  data_type: string;
  input_type: string;
  required: boolean;
  used_by_model: boolean;
  unit: string | null;
  min_value: number | null;
  max_value: number | null;
  observed_min: number | null;
  observed_max: number | null;
  options: (string | number)[];
  placeholder: string;
  dependencies: string[];
  validation_rules: string[];
}
export interface Metadata {
  features: Feature[];
  optional_fields: { name: string; unit: string; required: boolean; maximum: number }[];
  groups: Record<string, string[]>;
  brand_models: Record<string, string[]>;
  limits: Record<string, number>;
  capabilities: Record<string, boolean>;
  model_version: string;
  currency: string;
  examples: { request: Vehicle; response: PredictionEnvelope };
}
export interface Health {
  healthy: boolean;
  components: { api: boolean; model: boolean; database: boolean };
  model_version: string;
}
export interface Prediction {
  prediction_id: number | null;
  prediction_code: string;
  predicted_price: number;
  currency: string;
  price_range: null | Record<string, number>;
  market_comparison: null | {
    offered_price: number;
    difference: number;
    difference_percentage: number;
    status: string;
  };
  model: { algorithm: string; version: string };
  warnings: string[];
  history_saved: boolean;
}
export interface PredictionEnvelope extends Envelope<Prediction> {
  prediksi: number;
}
export interface Car {
  id: number;
  brand: string;
  model: string;
  production_year: number;
  mileage: number;
  transmission: string;
  location: string;
  price: number;
  source_data: Draft;
  created_at: string;
  similarity?: {
    year_distance: number;
    mileage_distance: number;
    transmission_match: boolean;
    location_match: boolean;
  };
}
export interface History {
  id: number;
  prediction_code: string;
  input_data: Vehicle;
  predicted_price: number;
  offered_price: number | null;
  price_difference: number | null;
  price_difference_percentage: number | null;
  market_comparison_status: string | null;
  model_version_id: number;
  result_metadata: { warnings: string[]; model: { algorithm: string; version: string } };
  created_at: string;
}
export interface Histories extends Listing<History> {
  summary: {
    average_prediction: number | null;
    minimum_prediction: number | null;
    maximum_prediction: number | null;
    average_offered_price: number | null;
  };
}
export interface Histogram {
  bins: { lower: number; upper: number; count: number }[];
  currency: string;
}
export interface Group {
  category: string | number;
  count: number;
  average_price: number;
  minimum_price: number;
  maximum_price: number;
}
export interface Summary {
  total_cars: number;
  brands: number;
  models: number;
  locations: number;
  average_price: number | null;
  median_price: number | null;
  minimum_price: number | null;
  maximum_price: number | null;
  average_mileage: number | null;
  year_min: number | null;
  year_max: number | null;
  most_listed_brands: Group[];
  notes: string[];
}
export interface Distributions {
  group_by: string;
  groups: Group[];
  pagination: Pagination;
  price_distribution: Histogram;
}
export interface Point {
  id?: number;
  mileage: number;
  price: number;
  production_year: number;
}
export interface Relationships {
  scatter: { points: Point[]; sample_limit: number; sampling: string; x: string; y: string };
  correlations: { features: string[]; matrix: (number | null)[][] };
}
export interface Benchmark {
  prediction: Prediction;
  historical: {
    count: number;
    minimum_price: number | null;
    maximum_price: number | null;
    average_price: number | null;
    median_price: number | null;
  };
  relative_position: null | {
    status: string;
    percentile_rank: number;
    difference_from_median: number;
    difference_percentage_from_median: number;
    method: string;
  };
  cars: Car[];
  criteria: { brand: string; model: string; year_tolerance: number; scope: string };
  visualization: {
    price_distribution: Histogram;
    markers: { label: string; price: number }[];
    scatter: { points: Point[]; x: string; y: string };
  };
  warnings: string[];
}
export interface Comparison {
  cars: {
    input: Vehicle;
    result: Prediction;
    difference_from_first: number;
    difference_percentage_from_first: number;
  }[];
  highest_estimate_index: number;
  lowest_estimate_index: number;
  reference_index: number;
  currency: string;
  visualization: {
    labels: string[];
    series: { name: string; values: (number | null)[] }[];
    unit: string;
  };
  interpretation: string;
}
export interface Scenario {
  name: string;
  changes: Draft;
}
export interface Simulation {
  baseline: Prediction;
  scenarios: {
    name: string;
    changes: Draft;
    result: Prediction;
    difference: number;
    difference_percentage: number;
  }[];
  visualization: { labels: string[]; prices: number[]; unit: string };
  interpretation: string;
}
export interface Dictionary {
  original: string;
  name: string;
  data_type: string;
  description: string;
  unit: string | null;
  missing: number;
  unique: number;
  role: string;
}
export interface Dataset {
  file: string;
  source: string;
  source_url: string | null;
  license: string | null;
  collection_period: string | null;
  raw_rows: number;
  raw_columns: number;
  clean_rows: number;
  training_rows: number;
  testing_rows: number;
  target: string;
  features: string[];
  split: string;
  missing_before: Record<string, number>;
  missing_after: Record<string, number>;
  duplicates_before: number;
  duplicates_after: number;
  outliers_iqr: Record<string, number>;
  cleaning: { invalid_rows_removed: number; duplicates_removed: number; clean_rows: number };
  mileage_interpretation: string;
}
export interface Selection {
  name: string;
  used: boolean;
  reason: string;
  data_type: string;
}
export interface ModelInfo {
  model_name: string;
  algorithm: string;
  version: string;
  trained_at: string;
  feature_count: number;
  encoded_feature_count: number;
  features: string[];
  raw_rows: number;
  clean_rows: number;
  training_rows: number;
  testing_rows: number;
  split: string;
  preprocessing: string;
  target: string;
  limitations: string[];
  feature_selection: Selection[];
  registered_versions?: { model_version: string; is_active: boolean }[];
}
export interface Metrics {
  r2: number;
  mae: number;
  rmse: number;
}
export interface Observation {
  actual: number;
  predicted: number;
  residual: number;
  absolute_error: number;
  source_record_hash: string;
}
export interface Evaluation {
  version: string;
  train: Metrics;
  test: Metrics;
  baseline: Metrics;
  selected_configuration: string;
  cross_validation: Record<
    string,
    { features: string[]; mean_r2: number; mean_mae: number; mean_rmse: number; std_rmse: number }
  >;
  deployment_support: {
    supported_test_rows: number;
    unsupported_test_rows: number;
    supported_fraction: number;
    supported_test_metrics: Metrics;
    description: string;
  };
  visualization: {
    actual_vs_predicted: Observation[];
    residual_histogram: { lower: number; upper: number; count: number }[];
    design_matrix: { columns: number; rank: number; condition_number: number };
    model_comparison: {
      configuration: string;
      validation_r2: number;
      validation_mae: number;
      validation_rmse: number;
    }[];
  };
  interpretation: string[];
}
export interface Coefficients {
  version: string;
  intercept: number;
  coefficients: { feature: string; coefficient: number }[];
  interpretation: string;
  feature_scales: { numeric: string; categorical: string };
}
export type Query = Record<string, string | number | boolean | null | undefined>;
