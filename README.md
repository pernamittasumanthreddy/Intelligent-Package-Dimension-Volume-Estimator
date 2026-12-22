# PackVision AI — Intelligent Package Dimension & Volume Estimator

A locally hosted, production-style logistics & computer-vision web application that estimates package dimensions (Length, Width, Height), total volume (cm³ and litres), shipping category, optional weight category (when user input is supplied), confidence score, interactive 3D geometry, and downloadable PDF reports.

**Zero paid or external APIs.** All OpenCV processing, local ML classification, database persistence, authentication, and PDF generation run inside your own infrastructure.

---

## Architecture Overview

```
package/
├── backend/
│   ├── packvision/              # Django settings, URLs, WSGI/ASGI, Celery
│   ├── accounts/                # Custom email-based User model, JWT auth, RBAC, admin user management
│   ├── packages/                # Package & multi-view PackageImage models + file validation
│   ├── measurements/            # Measurement model, analysis orchestration, recalculate, seed command
│   ├── computer_vision/         # Modular OpenCV + ML pipeline
│   │   ├── preprocessing/       # Blur/exposure quality validation, resize, bilateral denoise, CLAHE
│   │   ├── segmentation/        # Shadow-aware LAB distance, adaptive threshold, GrabCut refinement
│   │   ├── detection/           # Canny edges, contours, polygon shape & orientation detection
│   │   ├── calibration/         # Auto ID-1/PackVision card detection + manual dimension calibration
│   │   ├── dimension_estimation/# Perspective warp, multi-view height fusion & honest uncertainty
│   │   ├── volume_calculation/  # Exact V = L×W×H, dimensional weight, conditional weight category
│   │   ├── classification/      # Configurable shipping thresholds + local package type classifier
│   │   ├── visualization/       # Annotated CV overlay renderer (contours, ref card, dimension arrows)
│   │   └── model_training/      # Local RandomForest descriptor trainer + optional PyTorch CNN
│   ├── model_management/        # ModelVersion registry, uploads, activate/deactivate, evaluations
│   ├── analytics/               # Real DB-backed customer & admin analytics endpoints
│   ├── reports/                 # ReportLab PDF measurement certificate generator
│   └── tests/                   # Pytest unit & integration suite
└── frontend/
    └── src/
        ├── assets/              # Locally bundled high-resolution logistics photography
        ├── animations/          # Framer Motion industrial motion primitives
        ├── components/          # Logo, StatusBadge, AnimatedCounter, ConfirmModal, ProtectedRoute
        ├── dashboards/          # Customer (7 views) & Admin (5 views)
        ├── hooks/               # useAuth, useToast
        ├── layouts/             # Responsive DashboardLayout (desktop sidebar, tablet drawer, mobile bottom nav)
        ├── pages/               # Landing, SignIn, SignUp, ForgotPassword, MeasurementResult
        ├── services/            # Axios JWT API client with automatic refresh rotation
        ├── three-dimensional/   # React Three Fiber interactive 3D cardboard box + dimension indicators
        └── types/               # Strict TypeScript API contracts
```

---

## Calibration Philosophy

A single uncalibrated image cannot recover real-world depth. PackVision AI **never invents centimetres** from an uncalibrated photo:
1. **Reference Card Auto-Calibration**: Place a standard ISO ID-1 card (8.56 × 5.398 cm) or PackVision charcoal-and-orange fiducial card flat beside the parcel.
2. **Manual Known Dimension**: Enter one known edge (Length or Width) in `cm`, `mm`, `in`, or `m`.
3. **Multi-View Height Fusion**: Upload an additional side view or enter known height to replace single-view oblique height estimates.
4. **Conditional Weight Category**: Dimensional weight (`V ÷ 5000`) is always calculated; approximate weight category is assigned only when actual weight or a content density profile is provided.

---

## Additional Features

- **Multi-Language Support (8 Languages + RTL):** Instant UI switching across **English (`EN`)**, **Hindi (`HI`)**, **Telugu (`TE`)**, **Tamil (`TA`)**, **Spanish (`ES`)**, **French (`FR`)**, **German (`DE`)**, and **Arabic (`AR`, automatic RTL)**, persisted locally.
- **Offline Shipping Label & Note Translator (`/dashboard/translator`):** Local phrase glossary translator across all 8 languages with swap languages and copy-to-clipboard (zero external APIs).
- **Printable Shipping Label Generator (`/dashboard/labels`):** Print-ready thermal labels with deterministic local SVG barcodes, live dimensions, and multilingual handling badges.
- **Carrier Volumetric Weight Comparison (`/dashboard/carriers`):** Compare actual vs. dimensional billable weights across divisors (`3000`, `4000`, `5000`, `6000`, and custom) with Recharts chart.
- **Dark / Light Dashboard Theme Toggle:** Persistent charcoal dark mode and warm ivory light mode.
- **Batch Multi-Package Upload Queue (`/dashboard/batch`):** Queue up to 10 parcel photos with shared calibration defaults, per-file status, retry, and CSV export.
- **Live Display Unit Switcher (`cm` / `mm` / `in`):** Converts dimensions across customer/admin lists and measurement result panels instantaneously.
- **CSV Export API & Buttons:** Download customer-scoped (`/api/measurements/export/csv/`) or admin-wide (`/api/measurements/admin/export/csv/`) spreadsheets.
- **Database-Backed Shipping Rules Editor (`/admin/rules`):** Admins can live-edit `Small` / `Medium` / `Large` / `Extra Large` dimension, volume, and girth thresholds persisted in PostgreSQL/SQLite.
- **Admin Audit Activity Log (`/admin/audit-logs`):** Persistent governance log tracking user status toggles/deletions, model version activations, and shipping rule updates.
- **Diagnostics & Self-Hosted API Catalog:** `GET /api/health/` (DB check, OpenCV version, active model, measurement count) and `GET /api/catalog/`.

---

## Local Development Setup

### 1. Backend (Django + OpenCV + ML)
```bash
cd backend
pip install -r requirements.txt
python -m computer_vision.model_training
python manage.py migrate
python manage.py seed_packvision
python manage.py runserver 8000
```

> By default, local development uses SQLite if `DB_ENGINE` is unset. Set `DB_ENGINE=postgres` with `POSTGRES_*` environment variables (or run Docker Compose) to connect directly to PostgreSQL.

### 2. Frontend (React + TypeScript + Vite + Three.js)
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`.

### Demo Accounts (seeded automatically)
- **Customer**: `demo@packvision.ai` / `DemoPass123!`
- **Admin**: `admin@packvision.ai` / `AdminPass123!`

---

## Docker Compose (PostgreSQL + Redis + Celery + Gunicorn + Nginx)

```bash
cp .env.example .env
docker compose up --build
```
- Frontend: `http://localhost:8080`
- Backend API: `http://localhost:8000/api/health/`

---

## Running Tests & CI

Every pull request and push to `main` automatically runs GitHub Actions CI ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)):
- **Backend:** Django system check (`manage.py check`) + `pytest` (CV unit tests, calibration card auto-detection, auth/RBAC, PDF generation, thresholds, and sample workflow)
- **Frontend:** TypeScript check (`npm run lint`), Vitest component suite (`npm test`), and code-split Vite production build (`npm run build`)

```bash
# Backend unit, CV, auth, RBAC, upload & PDF tests
cd backend && pytest -v

# Frontend type-check, component tests & production build
cd frontend && npm run lint && npm test && npm run build
```
