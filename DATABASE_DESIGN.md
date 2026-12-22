# Database Design — PackVision AI

Primary engine: **PostgreSQL 16** (configured via `DB_ENGINE=postgres` and `POSTGRES_*` env vars / Docker Compose). Optional SQLite fallback is provided for lightweight local development and CI tests.

## Normalized Entities

### `accounts.User`
- Email-based authentication (`USERNAME_FIELD = 'email'`, indexed, unique)
- Fields: `full_name`, `email`, `phone`, `password` (PBKDF2 hash), `role` (`customer` / `admin`), `account_type`, `account_status`, `company_name`, `preferred_unit`, `is_active`, `is_staff`, `created_at`, `updated_at`

### `packages.Package`
- FK → `accounts.User` (`CASCADE`)
- `package_code` (unique indexed ID, e.g., `PKG-A1B2C3D4`), `package_name`, `package_image`, `package_type`, `package_shape`, `notes`, timestamps

### `packages.PackageImage`
- FK → `packages.Package` (`CASCADE`, `related_name='additional_views'`)
- Stores multi-view photos (`top`, `front`, `side`, `angle`) for height estimation

### `measurements.Measurement`
- FK → `packages.Package` (`CASCADE`)
- Dimensions: `length_cm`, `width_cm`, `height_cm`, `volume_cm3`, `volume_litres`, `girth_cm`, `length_plus_girth_cm`, `dim_weight_kg`
- Conditional weight: `user_weight_kg`, `weight_category`, `weight_basis`
- Classification: `shipping_category` (indexed), `dimensional_size`, `suggested_packaging_class`
- Calibration & ML: `confidence_score`, `calibration_method`, `calibration_label`, `px_per_cm`, `height_source`, `uncertainty_pct`, `orientation_deg`, `detected_package_type`, `package_type_confidence`, `detected_shape`
- Traceability: `annotated_image`, `processing_status` (indexed), `status_message`, `processing_time_ms`, `model_version_label`, `is_saved`, `analysis_metadata` (JSON), `calibration_inputs` (JSON)

### `measurements.ShippingRule`
- Unique `category` (`Small`, `Medium`, `Large`, `Extra Large`, `Oversized`), `sort_order`
- Thresholds: `max_length_cm`, `max_volume_litres`, `max_length_plus_girth_cm`
- Indicative rate config: `volumetric_divisor`, `base_rate`, `per_kg_rate`, `handling_fee`

### `model_management.ModelVersion`
- Unique `version`, `model_name`, `architecture`, `description`, `artifact_file`, `accuracy_metrics` (JSON), `status` (`active`/`inactive`/`staging`), FK `uploaded_by` → `User`

### `analytics.AuditLog`
- FK `actor` → `User` (`SET_NULL`), `actor_email`, `action` (indexed), `target_type`, `target_id`, `summary`, `created_at`

### `notifications.Notification`
- FK `user` → `User` (`CASCADE`), `title`, `message`, `level`, `link_path`, `is_read` (indexed), `created_at`
