export type UserRole = 'customer' | 'admin';
export type AccountStatus = 'active' | 'inactive' | 'suspended';
export type AccountType = 'individual' | 'business' | 'logistics' | 'enterprise';

export interface User {
  id: number;
  full_name: string;
  email: string;
  phone: string;
  role: UserRole;
  account_type: AccountType;
  account_status: AccountStatus;
  company_name: string;
  preferred_unit: string;
  is_active: boolean;
  created_at: string;
  last_login: string | null;
  measurement_count?: number;
}

export interface AuthTokens {
  access: string;
  refresh: string;
}

export interface PackageImageItem {
  id: number;
  view_type: string;
  image: string;
  image_url: string;
  uploaded_at: string;
}

export interface PackageRecord {
  id: number;
  package_code: string;
  package_name: string;
  package_type: string;
  package_shape: string;
  notes: string;
  image_url: string | null;
  additional_views: PackageImageItem[];
  owner_email: string;
  owner_name: string;
  created_at: string;
  updated_at: string;
}

export interface PipelineStep {
  step: number;
  name: string;
  status: string;
  score?: number;
  resolution?: string;
  shape?: string;
  coverage?: number;
  method?: string;
  height_source?: string;
  volume_litres?: number;
  category?: string;
  elapsed_ms?: number;
}

export interface AnalysisMetadata {
  quality?: {
    width: number;
    height: number;
    blur_score: number;
    brightness: number;
    contrast: number;
    quality_score: number;
    issues: string[];
    is_acceptable: boolean;
  };
  calibration?: {
    is_calibrated: boolean;
    method: string;
    px_per_cm: number | null;
    reference_label: string;
    calibration_confidence: number;
    notes: string;
  };
  dimensions?: {
    length_cm: number;
    width_cm: number;
    height_cm: number;
    height_source: string;
    perspective_corrected: boolean;
    uncertainty_pct: number;
    dimension_notes: string;
  } | null;
  volume?: {
    volume_cm3: number;
    volume_litres: number;
    girth_cm: number;
    length_plus_girth_cm: number;
    dim_weight_kg: number;
    weight_category: string | null;
    weight_basis: string;
  } | null;
  shipping?: {
    category: string;
    dimensional_size: string;
    suggested_packaging_class: string;
    description: string;
  } | null;
  bounding_box_px?: number[] | null;
  guidance?: string[];
  pipeline_steps?: PipelineStep[];
}

export interface Measurement {
  id: number;
  package: PackageRecord;
  length_cm: number | null;
  width_cm: number | null;
  height_cm: number | null;
  volume_cm3: number | null;
  volume_litres: number | null;
  girth_cm: number | null;
  length_plus_girth_cm: number | null;
  dim_weight_kg: number | null;
  user_weight_kg: number | null;
  weight_category: string;
  weight_basis: string;
  shipping_category: string;
  dimensional_size: string;
  suggested_packaging_class: string;
  confidence_score: number;
  calibration_method: string;
  calibration_label: string;
  px_per_cm: number | null;
  height_source: string;
  uncertainty_pct: number | null;
  orientation_deg: number | null;
  detected_package_type: string;
  package_type_confidence: number;
  detected_shape: string;
  annotated_image_url: string | null;
  processing_status:
    | 'pending'
    | 'processing'
    | 'completed'
    | 'needs_calibration'
    | 'unclear_image'
    | 'no_package_detected'
    | 'failed';
  status_message: string;
  processing_time_ms: number;
  model_version_label: string;
  is_saved: boolean;
  analysis_metadata: AnalysisMetadata;
  calibration_inputs: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface ShippingThreshold {
  id?: number;
  category: string;
  sort_order?: number;
  max_length_cm: number;
  max_volume_litres: number;
  max_length_plus_girth_cm: number;
  dimensional_size: string;
  suggested_packaging_class: string;
  description: string;
  volumetric_divisor?: number;
  base_rate?: number;
  per_kg_rate?: number;
  handling_fee?: number;
  updated_at?: string;
}

export interface CustomerAnalytics {
  summary: {
    total_packages_analyzed: number;
    successful_measurements: number;
    average_volume_litres: number;
    average_confidence_pct: number;
    small_packages: number;
    medium_packages: number;
    large_packages: number;
    extra_large_packages: number;
  };
  category_distribution: { name: string; value: number }[];
  volume_series: {
    code: string;
    date: string;
    volume_litres: number;
    volume_cm3: number;
    category: string;
  }[];
  recent_measurements: Measurement[];
}

export interface AdminAnalytics {
  summary: {
    total_users: number;
    total_measurements: number;
    daily_measurements: number;
    monthly_measurements: number;
    most_common_package_type: string;
    success_rate_pct: number;
    avg_processing_time_ms: number;
  };
  classification_distribution: { name: string; value: number }[];
  package_type_distribution: { name: string; value: number }[];
  daily_trends: { date: string; uploads: number }[];
  confidence_distribution: { range: string; count: number }[];
}

export interface ModelVersion {
  id: number;
  model_name: string;
  version: string;
  architecture: string;
  description: string;
  artifact_file: string | null;
  accuracy_metrics: Record<string, number>;
  status: 'active' | 'inactive' | 'staging';
  uploaded_by_email: string;
  uploaded_at: string;
}

export interface ModelEvaluation {
  id: number;
  model_name: string;
  version: string;
  status: string;
  metrics: Record<string, number>;
  total_inferences: number;
  successful_inferences: number;
  success_rate: number | null;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface AuditLogEntry {
  id: number;
  actor_email: string;
  action: string;
  target_type: string;
  target_id: string;
  summary: string;
  created_at: string;
}

export interface NotificationItem {
  id: number;
  title: string;
  message: string;
  level: 'info' | 'success' | 'warning' | 'error';
  link_path: string;
  is_read: boolean;
  created_at: string;
}
