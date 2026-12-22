# Project Architecture — PackVision AI

PackVision AI follows a modular, decoupled three-tier architecture designed to operate **100% locally** without paid or external APIs.

## High-Level Topology

```
Browser (Desktop / Tablet / Mobile)
    │
    ▼
React 18 + TypeScript + Vite + Three.js + Tailwind CSS
    │  REST JSON / Multipart + Rotating JWT Bearer
    ▼
Django REST Framework (Gunicorn in Docker / runserver locally)
    ├── accounts          Custom email User, JWT auth, RBAC, Admin user management
    ├── packages          Package & multi-view PackageImage models + PIL validators
    ├── measurements      Measurement records, ShippingRule DB model, CSV export, seed command
    ├── computer_vision   Modular OpenCV + NumPy + scikit-learn + optional PyTorch CNN engine
    ├── model_management  ModelVersion registry, upload, activation, benchmark metrics API
    ├── analytics         Real DB aggregations + persistent AuditLog model
    ├── notifications     Per-user measurement & calibration alerts
    ├── reports           ReportLab PDF report generator
    └── api               Health diagnostics & self-hosted endpoint catalog
    │
    ├── PostgreSQL (primary in Docker/production) / SQLite (optional local fallback)
    └── Redis + Celery worker (optional async task queue)
```

## Frontend Structure (`frontend/src/`)

- `assets/` — Locally bundled high-resolution warehouse & sample calibration photography.
- `animations/` — Framer Motion easing & reveal variants.
- `components/` — Reusable UI primitives (`Logo`, `StatusBadge`, `ConfirmModal`, `LanguageSwitcher`, `UnitSwitcher`, `ThemeToggle`, `BarcodeSvg`, `ProtectedRoute`).
- `dashboards/customer/` — Overview, New Measurement, Batch Queue, My Measurements, Saved Packages, History, Shipping Categories, Carrier Weights, Label Generator, Label Translator, Notifications, Profile, Settings.
- `dashboards/admin/` — Admin Overview, Users, Measurements, Shipping Rules Editor, Model Management, System Analytics, Audit Logs.
- `hooks/` — `useAuth`, `useToast`, `useUnit`, `useTheme`.
- `i18n/` — 8-language translations (`en`, `hi`, `te`, `ta`, `es`, `fr`, `de`, `ar` with automatic RTL) and offline shipping phrase glossary.
- `layouts/` — Responsive `DashboardLayout` (desktop sidebar, tablet drawer, mobile bottom bar).
- `services/` — Axios client with automatic JWT refresh rotation and pure carrier volumetric math.
- `three-dimensional/` — React Three Fiber interactive kraft box (`PackageBox3D`) with floor grid & wireframe toggles.

## Key Architectural Principles

1. **Honest Calibration**: Single uncalibrated images return `needs_calibration` rather than inventing dimensions.
2. **Strict Tenant Isolation**: Customers can only read, export, recalculate, or delete their own packages and measurements.
3. **Zero External APIs**: All CV inference, package classification, label translation, barcode rendering, and PDF generation run locally.
