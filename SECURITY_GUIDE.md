# Security Guide — PackVision AI

## Implemented Controls

- **Authentication**: Custom email-based `User` model using PBKDF2 password hashing and Django password validators (min length 8, similarity/common/numeric checks).
- **JWT Token Lifecycle**: Short-lived access tokens (`2h`), rotating refresh tokens (`14d`), and server-side token blacklisting on logout (`rest_framework_simplejwt.token_blacklist`).
- **Role-Based Access Control (RBAC)**: Strict `IsAdminRole` and `IsOwnerOrAdmin` permissions ensure customers can never read, export, recalculate, or delete other users' records or access admin endpoints.
- **Upload Validation**: File extension allowlist (`.jpg`, `.jpeg`, `.png`, `.webp`), size cap (`12 MB` configurable via `MAX_UPLOAD_SIZE_MB`), and full PIL `Image.verify()` integrity check.
- **Rate Limiting**: Scoped DRF throttles (`anon: 60/min`, `user: 240/min`, `auth: 20/min`, `upload: 30/min`).
- **Security Headers & CORS**: `X_FRAME_OPTIONS = 'DENY'`, `SECURE_CONTENT_TYPE_NOSNIFF = True`, explicit CORS origins, and production-mode secure cookies.
- **Audit Logging**: Persistent `AuditLog` records admin user status toggles, user deletions, model version switches, and shipping rule modifications.

## Production Hardening Checklist

- Replace `DJANGO_SECRET_KEY` with a strong random value.
- Set `DJANGO_DEBUG=False` and restrict `DJANGO_ALLOWED_HOSTS`.
- Serve behind TLS/HTTPS termination (reverse proxy such as Caddy, Traefik, or cloud load balancer).
- Rotate or disable seeded demo accounts (`demo@packvision.ai`, `admin@packvision.ai`) in production.
