# Deployment Guide — PackVision AI

## Docker Compose (Production-Style Stack)

1. Copy environment template and set strong secrets:
   ```bash
   cp .env.example .env
   ```
2. Launch PostgreSQL 16, Redis 7, Django/Gunicorn backend, Celery worker, and Nginx-served React frontend:
   ```bash
   docker compose up --build -d
   ```
3. Verify health endpoint:
   ```bash
   curl http://localhost:8000/api/health/
   ```
4. Open the web application at `http://localhost:8080`.

## Local Development

### Backend
```bash
cd backend
pip install -r requirements.txt
python -m computer_vision.model_training
python manage.py migrate
python manage.py seed_packvision
python manage.py runserver 8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## PostgreSQL Backup Strategy

```bash
docker compose exec db pg_dump -U packvision packvision > packvision_backup_$(date +%Y%m%d).sql
```
Restore with `psql`:
```bash
docker compose exec -T db psql -U packvision packvision < packvision_backup_YYYYMMDD.sql
```
