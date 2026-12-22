"""Django settings for PackVision AI backend."""
from datetime import timedelta
from pathlib import Path
import os
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / '.env')

SECRET_KEY = os.environ.get('DJANGO_SECRET_KEY', 'packvision-dev-secret-key-change-in-production-7f9a2e1c')
DEBUG = os.environ.get('DJANGO_DEBUG', 'True').lower() in ('true', '1', 'yes')

ALLOWED_HOSTS = [
    h.strip() for h in os.environ.get('DJANGO_ALLOWED_HOSTS', 'localhost,127.0.0.1,0.0.0.0,testserver').split(',') if h.strip()
]

INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    # Third-party
    'rest_framework',
    'rest_framework_simplejwt',
    'rest_framework_simplejwt.token_blacklist',
    'corsheaders',
    'django_filters',
    # Local apps
    'accounts',
    'packages',
    'measurements',
    'model_management',
    'analytics',
    'reports',
    'notifications',
    'system_settings',
    'api',
]

MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',
    'django.middleware.security.SecurityMiddleware',
    'whitenoise.middleware.WhiteNoiseMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'packvision.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.debug',
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'packvision.wsgi.application'
ASGI_APPLICATION = 'packvision.asgi.application'

# Database configuration: PostgreSQL primary (Docker / production), SQLite fallback when DB_ENGINE=sqlite
DB_ENGINE = os.environ.get('DB_ENGINE', '').lower()
POSTGRES_DB = os.environ.get('POSTGRES_DB', '')

if DB_ENGINE == 'postgres' or (POSTGRES_DB and DB_ENGINE != 'sqlite'):
    DATABASES = {
        'default': {
            'ENGINE': 'django.db.backends.postgresql',
            'NAME': os.environ.get('POSTGRES_DB', 'packvision'),
            'USER': os.environ.get('POSTGRES_USER', 'packvision'),
            'PASSWORD': os.environ.get('POSTGRES_PASSWORD', 'packvision_pass'),
            'HOST': os.environ.get('POSTGRES_HOST', 'localhost'),
            'PORT': os.environ.get('POSTGRES_PORT', '5432'),
        }
    }
else:
    DATABASES = {
        'default': {
            'ENGINE': 'django.db.backends.sqlite3',
            'NAME': BASE_DIR / 'db.sqlite3',
        }
    }

AUTH_USER_MODEL = 'accounts.User'

AUTH_PASSWORD_VALIDATORS = [
    {'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator'},
    {'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator', 'OPTIONS': {'min_length': 8}},
    {'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator'},
    {'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator'},
]

PASSWORD_HASHERS = [
    'django.contrib.auth.hashers.PBKDF2PasswordHasher',
    'django.contrib.auth.hashers.PBKDF2SHA1PasswordHasher',
]

LANGUAGE_CODE = 'en-us'
TIME_ZONE = 'UTC'
USE_I18N = True
USE_TZ = True

STATIC_URL = '/static/'
STATIC_ROOT = BASE_DIR / 'staticfiles'
STATIC_ROOT.mkdir(exist_ok=True)

MEDIA_URL = '/media/'
MEDIA_ROOT = BASE_DIR / 'media'
SAMPLE_MEDIA_DIR = BASE_DIR / 'sample_media'

MAX_UPLOAD_SIZE_BYTES = int(os.environ.get('MAX_UPLOAD_SIZE_MB', '12')) * 1024 * 1024
ALLOWED_IMAGE_EXTENSIONS = {'.jpg', '.jpeg', '.png', '.webp'}

DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'

# Django REST Framework
REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': (
        'rest_framework_simplejwt.authentication.JWTAuthentication',
    ),
    'DEFAULT_PERMISSION_CLASSES': (
        'rest_framework.permissions.IsAuthenticated',
    ),
    'DEFAULT_FILTER_BACKENDS': (
        'django_filters.rest_framework.DjangoFilterBackend',
        'rest_framework.filters.SearchFilter',
        'rest_framework.filters.OrderingFilter',
    ),
    'DEFAULT_PAGINATION_CLASS': 'rest_framework.pagination.PageNumberPagination',
    'PAGE_SIZE': 20,
    'DEFAULT_THROTTLE_CLASSES': (
        'rest_framework.throttling.AnonRateThrottle',
        'rest_framework.throttling.UserRateThrottle',
    ),
    'DEFAULT_THROTTLE_RATES': {
        'anon': '60/minute',
        'user': '240/minute',
        'auth': '20/minute',
        'upload': '30/minute',
    },
    'EXCEPTION_HANDLER': 'rest_framework.views.exception_handler',
}

# SimpleJWT Configuration
SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(hours=2),
    'REFRESH_TOKEN_LIFETIME': timedelta(days=14),
    'ROTATE_REFRESH_TOKENS': True,
    'BLACKLIST_AFTER_ROTATION': True,
    'AUTH_HEADER_TYPES': ('Bearer',),
    'UPDATE_LAST_LOGIN': True,
}

# CORS
CORS_ALLOWED_ORIGINS = [
    o.strip()
    for o in os.environ.get(
        'CORS_ALLOWED_ORIGINS',
        'http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173,http://127.0.0.1:4173,http://localhost:3000',
    ).split(',')
    if o.strip()
]
CORS_ALLOW_CREDENTIALS = True
CSRF_TRUSTED_ORIGINS = CORS_ALLOWED_ORIGINS

# Security headers
SECURE_CONTENT_TYPE_NOSNIFF = True
X_FRAME_OPTIONS = 'DENY'
if not DEBUG:
    SECURE_BROWSER_XSS_FILTER = True
    SESSION_COOKIE_SECURE = True
    CSRF_COOKIE_SECURE = True

# Celery / Redis
CELERY_BROKER_URL = os.environ.get('REDIS_URL', 'redis://localhost:6379/0')
CELERY_RESULT_BACKEND = os.environ.get('REDIS_URL', 'redis://localhost:6379/0')
CELERY_TASK_ALWAYS_EAGER = os.environ.get('CELERY_TASK_ALWAYS_EAGER', 'True').lower() in ('true', '1', 'yes')
CELERY_ACCEPT_CONTENT = ['json']
CELERY_TASK_SERIALIZER = 'json'
CELERY_RESULT_SERIALIZER = 'json'

# Configurable shipping classification thresholds
SHIPPING_THRESHOLDS = [
    {
        'category': 'Small',
        'max_length_cm': 25.0,
        'max_volume_litres': 6.0,
        'max_length_plus_girth_cm': 70.0,
        'dimensional_size': 'Compact Parcel',
        'suggested_packaging_class': 'Standard Small Mailer / S-Box',
        'description': 'Fits easily in letterbox totes, small lockers, and standard courier satchels.',
    },
    {
        'category': 'Medium',
        'max_length_cm': 45.0,
        'max_volume_litres': 28.0,
        'max_length_plus_girth_cm': 130.0,
        'dimensional_size': 'Standard Parcel',
        'suggested_packaging_class': 'Single-Wall Corrugated Carton (M-Box)',
        'description': 'Ideal for e-commerce fulfillment, shoeboxes, electronics, and multi-item orders.',
    },
    {
        'category': 'Large',
        'max_length_cm': 75.0,
        'max_volume_litres': 95.0,
        'max_length_plus_girth_cm': 220.0,
        'dimensional_size': 'Oversized Carton',
        'suggested_packaging_class': 'Double-Wall Heavy-Duty Carton (L-Box)',
        'description': 'Requires reinforced corrugated handling and dedicated conveyor sorting lanes.',
    },
    {
        'category': 'Extra Large',
        'max_length_cm': 120.0,
        'max_volume_litres': 220.0,
        'max_length_plus_girth_cm': 300.0,
        'dimensional_size': 'Freight / Bulk Parcel',
        'suggested_packaging_class': 'Palletized Crate / Export Master Carton (XL)',
        'description': 'Exceeds standard parcel thresholds; inspect carrier surcharge and liftgate requirements.',
    },
    {
        'category': 'Oversized',
        'max_length_cm': 9999.0,
        'max_volume_litres': 999999.0,
        'max_length_plus_girth_cm': 99999.0,
        'dimensional_size': 'Oversized Industrial Freight',
        'suggested_packaging_class': 'Custom Skid / Crated Heavy Freight',
        'description': 'Requires specialized pallet handling and manual carrier rate confirmation.',
    },
]
