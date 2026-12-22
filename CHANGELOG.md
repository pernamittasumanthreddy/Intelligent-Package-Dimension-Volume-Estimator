# Changelog

All notable changes are recorded from real merged Pull Requests on `main`.

## 2026-12-22 — Initial Platform & Incremental Feature Releases

- **Initial Commit (`883a1b7`)**: Full PackVision AI platform — Django REST API, OpenCV/ML 7-step pipeline, ReportLab PDF export, React/TypeScript/Three.js UI, Docker Compose, seeded sample data.
- **PR #1 (`ci/github-actions-workflow`)**: Automated GitHub Actions CI for backend `pytest` and frontend lint/test/build.
- **PR #2 (`perf/frontend-code-splitting`)**: Route-level `React.lazy` + Rollup vendor chunks (entry bundle reduced from 1,807 kB → ~73–90 kB).
- **PR #3 (`fix/cv-label-bounds-and-tests`)**: Frame-clamped CV annotation labels and expanded backend tests.
- **PR #4 (`test/frontend-coverage-and-polish`)**: Interactive component tests and `STATIC_ROOT` warning fix.
- **PR #5 (`feat/i18n-multilang-translator`)**: EN/HI/ES/FR i18n and offline Shipping Label & Note Translator.
- **PR #6 (`feat/unit-switcher-and-csv-export`)**: Global `cm`/`mm`/`in` unit switcher and customer/admin CSV export API.
- **PR #7 (`feat/db-shipping-thresholds-editor`)**: DB-backed `ShippingRule` model and Admin Shipping Rules Editor UI.
- **PR #8 (`feat/api-catalog-and-enhanced-health`)**: Diagnostics `/api/health/` and self-hosted `/api/catalog/`.
- **PR #9 (`feat/more-languages-and-rtl`)**: Added Telugu, Tamil, German, and Arabic with automatic RTL switching (8 languages total).
- **PR #10 (`feat/printable-shipping-label`)**: Printable thermal shipping label generator with deterministic SVG barcode.
- **PR #11 (`feat/carrier-volumetric-comparison`)**: Carrier volumetric vs actual billable weight comparison tool.
- **PR #12 (`feat/dark-light-theme-toggle`)**: Persistent dark/light dashboard theme toggle.
- **PR #13 (`feat/admin-audit-activity-log`)**: Persistent Django `AuditLog` model, admin API, and `/admin/audit-logs` UI.
- **PR #14 (`feat/batch-upload-queue`)**: Batch multi-package upload queue with retry and CSV export.
- **PR #15 (`feat/notifications-and-saved-packages`)**: Django `notifications` app, auto alerts, inbox UI, and Saved Packages view.
- **PR #16 (`feat/shipping-rates-and-oversized`)**: `Oversized` tier, admin-configured rate fields, and indicative cost API.
- **PR #17 (`feat/landing-copy-and-3d-grid`)**: *Measure Beyond the Box.* hero copy and 3D measurement floor grid/wireframe toggles.
- **PR #18 (`feat/ai-model-evaluation-metrics`)**: Held-out precision, recall, F1, inference timing, confusion matrix, and `/api/models/benchmark/`.
