# API Documentation — PackVision AI

Base URL: `/api/` (self-hosted catalog available at `GET /api/catalog/`).  
Authentication: **Bearer JWT** (`Authorization: Bearer <access_token>`) with rotating refresh tokens.

## Health & Discovery

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health/` | Public | DB status, OpenCV/Django versions, active model label, measurement count. |
| `GET` | `/api/catalog/` | Public | Structured endpoint index. |

## Authentication (`accounts`)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register/` | Public | Register customer account (returns user + JWT tokens). |
| `POST` | `/api/auth/login/` | Public | Sign in by email & password (blocks deactivated accounts). |
| `POST` | `/api/auth/logout/` | User | Blacklist refresh token. |
| `POST` | `/api/auth/token/refresh/` | Public | Rotate JWT access/refresh token pair. |
| `GET / PATCH` | `/api/auth/me/` | User | Retrieve or update authenticated user profile. |
| `POST` | `/api/auth/change-password/` | User | Verify current password and update securely. |
| `POST` | `/api/auth/forgot-password/` | Public | Non-enumerating local password reset request notice. |

## Measurements & Shipping (`measurements`, `packages`)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/measurements/analyze/` | User | Multipart upload (`image`, optional `additional_images`, calibration inputs, or `use_sample=true`) running the 7-step CV pipeline. |
| `GET` | `/api/measurements/` | User | Paginated list scoped to current user (filter by `shipping_category`, `processing_status`, `is_saved`, `date_from`, `date_to`, `search`). |
| `GET / PATCH / DELETE` | `/api/measurements/{id}/` | Owner / Admin | Retrieve, update, or delete measurement & orphan package. |
| `POST` | `/api/measurements/{id}/recalculate/` | Owner / Admin | Re-run CV dimensioning with updated calibration/weight inputs. |
| `POST` | `/api/measurements/{id}/save/` | Owner / Admin | Toggle `is_saved` bookmark flag. |
| `GET` | `/api/measurements/export/csv/` | User | Download customer measurements as UTF-8 CSV. |
| `GET` | `/api/measurements/export/json/` | User | Export customer measurements as structured JSON. |
| `GET` | `/api/measurements/thresholds/` | Public | Active DB-backed shipping category thresholds (5 tiers: Small → Oversized). |
| `POST` | `/api/measurements/estimate-cost/` | Public | Indicative cost estimate from admin-configured rates (never live courier quotes). |

## Reports, Notifications & Customer Analytics

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/reports/measurements/{id}/pdf/` | Owner / Admin | Download ReportLab PDF measurement report. |
| `GET` | `/api/reports/calibration-card/pdf/` | Public | Download exact-scale printable ISO ID-1 calibration card PDF. |
| `GET` | `/api/analytics/customer/` | User | Live customer KPI summary, category distribution, volume trend, recent runs. |
| `GET` | `/api/notifications/` | User | List user alerts and `unread_count`. |
| `POST` | `/api/notifications/{id}/read/` | User | Mark single notification read. |
| `POST` | `/api/notifications/read-all/` | User | Mark all unread notifications read. |
| `POST` | `/api/notifications/admin/broadcast/` | Admin | Send announcement to all active users (logged to `AuditLog`). |
| `GET / PATCH` | `/api/admin/settings/` | Admin | List or update persisted `SystemSetting` entries. |
| `GET` | `/api/admin/settings/storage/` | Admin | Real media disk usage, file counts, and DB engine diagnostics. |

## Administration (Admin Role Required)

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/auth/admin/users/` | Search/filter all users with measurement counts. |
| `POST` | `/api/auth/admin/users/{id}/toggle-status/` | Activate or deactivate customer (logged to `AuditLog`). |
| `DELETE` | `/api/auth/admin/users/{id}/` | Delete account (self-deletion blocked; logged to `AuditLog`). |
| `GET` | `/api/measurements/admin/all/` | View/search/filter all measurements across platform. |
| `GET` | `/api/measurements/admin/export/csv/` | Export all measurements as CSV. |
| `GET / POST` | `/api/measurements/admin/rules/` | List or create `ShippingRule` records. |
| `GET / PATCH / DELETE` | `/api/measurements/admin/rules/{id}/` | Edit thresholds, volumetric divisor, and indicative rates (logged to `AuditLog`). |
| `GET / POST` | `/api/models/` | List or upload new `ModelVersion` entries. |
| `POST` | `/api/models/{id}/toggle/` | Activate/deactivate model version (logged to `AuditLog`). |
| `GET` | `/api/models/benchmark/` | Real held-out metrics & confusion matrix from local classifier artifact. |
| `GET` | `/api/models/evaluations/` | Inference counts & success rates per model version. |
| `GET` | `/api/analytics/admin/` | Platform KPIs, 14-day trend, confidence buckets, package type breakdown. |
| `GET` | `/api/analytics/admin/audit-logs/` | Persistent admin governance audit log. |
