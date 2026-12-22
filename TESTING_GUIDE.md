# Testing Guide — PackVision AI

## Backend (`pytest` + `pytest-django`)

```bash
cd backend
pytest -v
```

Coverage includes:
- `tests/test_computer_vision.py`: unit conversion, exact volume calculation, conditional weight categories, shipping thresholds, blurry/tiny/dark rejection, uncalibrated honesty, manual calibration consistency, real sample kraft box auto-card detection, perspective correction, label bounds clamping, and local classifier training/confusion matrix verification.
- `tests/test_api.py`: registration/login/me, password mismatch, deactivated account blocking, invalid upload rejection, full upload → analyze → recalculate → `%PDF` download → cross-user 403 isolation → admin delete, thresholds API, indicative cost estimate, CSV export & RBAC, `ShippingRule` CRUD, `AuditLog` recording, `Notification` triggers, and health/catalog checks.

## Frontend (`vitest` + React Testing Library)

```bash
cd frontend
npm run lint    # tsc --noEmit
npm test        # vitest run
npm run build   # tsc -b && vite build
```

Coverage includes:
- `src/test/app.test.tsx`: Brand logo, `StatusBadge`, `SignInPage`.
- `src/test/components.test.tsx`: `ConfirmModal`, `ProtectedRoute` redirect, `SignUpPage` password mismatch validation.
- `src/test/i18n.test.tsx`: 8-language offline glossary translation, unknown note preservation, Arabic RTL switching.
- `src/test/barcode.test.tsx`: Deterministic SVG barcode rendering & accessibility.
- `src/test/carrier.test.ts`: Volumetric vs actual billable weight math.
- `src/test/theme.test.tsx`: Dark/light theme toggle & `localStorage` persistence.

## CI Automation

Every push and PR to `main` automatically runs Django checks + `pytest` and frontend lint + Vitest + Vite build via `.github/workflows/ci.yml`.
