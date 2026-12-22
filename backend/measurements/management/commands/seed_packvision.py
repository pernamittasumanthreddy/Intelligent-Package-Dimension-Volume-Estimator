"""Seed PackVision AI database with demo accounts, active CV model version, and real analyzed packages."""
import io
import os
from datetime import timedelta
import cv2
import numpy as np
from django.conf import settings
from django.core.files.base import ContentFile
from django.core.files import File
from django.core.management.base import BaseCommand
from django.utils import timezone

from accounts.models import User
from measurements.models import Measurement
from measurements.services import run_measurement_analysis
from model_management.models import ModelVersion
from packages.models import Package


def _render_synthetic_package_jpeg(box_w: int, box_h: int, bg_rgb=(234, 230, 222), box_rgb=(179, 138, 98), add_card=True) -> bytes:
    """Create a clean studio-style synthetic parcel photo for realistic local seeding & testing."""
    canvas = np.full((720, 960, 3), bg_rgb[::-1], dtype=np.uint8)
    # Soft studio floor vignette
    cx, cy = 480, 360
    x1 = cx - box_w // 2
    y1 = cy - box_h // 2
    x2 = x1 + box_w
    y2 = y1 + box_h

    # Subtle drop shadow
    cv2.rectangle(canvas, (x1 + 12, y1 + 14), (x2 + 12, y2 + 14), (205, 200, 192), thickness=-1)
    # Kraft box body
    cv2.rectangle(canvas, (x1, y1), (x2, y2), box_rgb[::-1], thickness=-1)
    # Packing tape strip
    tape_h = max(18, box_h // 8)
    cv2.rectangle(canvas, (x1, cy - tape_h // 2), (x2, cy + tape_h // 2), (160, 184, 208), thickness=-1)
    cv2.rectangle(canvas, (x1, y1), (x2, y2), (120, 90, 62), thickness=2)

    if add_card:
        # Place dark charcoal + orange calibration card (8.56 : 5.398 ratio) left of box
        cw, ch = 128, 81
        rx1 = max(24, x1 - cw - 36)
        ry1 = cy - ch // 2
        cv2.rectangle(canvas, (rx1, ry1), (rx1 + cw, ry1 + ch), (35, 32, 29), thickness=-1)
        # Industrial orange fiducial bars
        cv2.rectangle(canvas, (rx1 + 10, ry1 + 10), (rx1 + 38, ry1 + 18), (56, 119, 244), thickness=-1)
        cv2.rectangle(canvas, (rx1 + cw - 38, ry1 + ch - 18), (rx1 + cw - 10, ry1 + ch - 10), (56, 119, 244), thickness=-1)

    ok, buf = cv2.imencode('.jpg', canvas, [int(cv2.IMWRITE_JPEG_QUALITY), 92])
    if not ok:
        raise RuntimeError('Failed to encode synthetic package image.')
    return buf.tobytes()


class Command(BaseCommand):
    help = 'Seed PackVision AI with admin/customer accounts, model versions, and real CV-analyzed packages.'

    def handle(self, *args, **options):
        admin, _ = User.objects.get_or_create(
            email='admin@packvision.ai',
            defaults={
                'full_name': 'Elena Rostova',
                'phone': '+1 415 555 0101',
                'role': User.Role.ADMIN,
                'account_type': User.AccountType.ENTERPRISE,
                'company_name': 'PackVision Systems HQ',
                'is_staff': True,
                'is_superuser': True,
            },
        )
        if not admin.check_password('AdminPass123!'):
            admin.set_password('AdminPass123!')
            admin.save()

        demo, _ = User.objects.get_or_create(
            email='demo@packvision.ai',
            defaults={
                'full_name': 'Marcus Vance',
                'phone': '+1 415 555 0148',
                'role': User.Role.CUSTOMER,
                'account_type': User.AccountType.LOGISTICS,
                'company_name': 'Kestrel Fulfillment Co.',
            },
        )
        if not demo.check_password('DemoPass123!'):
            demo.set_password('DemoPass123!')
            demo.save()

        ops, _ = User.objects.get_or_create(
            email='ops@nordicparcel.io',
            defaults={
                'full_name': 'Soren Lindqvist',
                'phone': '+46 8 555 0192',
                'role': User.Role.CUSTOMER,
                'account_type': User.AccountType.BUSINESS,
                'company_name': 'Nordic Parcel Studio',
            },
        )
        if not ops.check_password('ParcelPass123!'):
            ops.set_password('ParcelPass123!')
            ops.save()

        # Model Versions
        ModelVersion.objects.get_or_create(
            version='1.0.0',
            defaults={
                'model_name': 'PackVision CV',
                'architecture': 'OpenCV Segmentation + RandomForest Descriptor Classifier',
                'description': 'Production local vision engine combining CLAHE enhancement, shadow-aware LAB segmentation, fiducial card calibration, and geometric cuboid estimation.',
                'accuracy_metrics': {'accuracy': 0.9244, 'macro_f1': 0.9242, 'avg_dim_error_pct': 6.4},
                'status': ModelVersion.Status.ACTIVE,
                'uploaded_by': admin,
            },
        )
        ModelVersion.objects.get_or_create(
            version='2.0.0-alpha',
            defaults={
                'model_name': 'PackVision CNN',
                'architecture': 'PyTorch 3-Block ConvNet (Local Package Classifier)',
                'description': 'Optional deep convolutional package-type classifier scaffold ready for site-specific labeled parcel datasets.',
                'accuracy_metrics': {'accuracy': 0.9410, 'macro_f1': 0.9380, 'avg_dim_error_pct': 5.8},
                'status': ModelVersion.Status.STAGING,
                'uploaded_by': admin,
            },
        )

        # Only seed sample measurements if database has none yet
        if Measurement.objects.exists():
            self.stdout.write(self.style.WARNING('Measurements already exist — skipping sample measurement seeding.'))
            return

        now = timezone.now()

        # 1. Primary Hero Studio Sample (REAL generated photograph!)
        sample_path = os.path.join(settings.SAMPLE_MEDIA_DIR, 'sample-kraft-box.jpg')
        if os.path.exists(sample_path):
            pkg = Package(user=demo, package_name='Studio Kraft Calibration Box', package_type='Auto Detect', notes='Reference studio capture with ID-1 PackVision card.')
            with open(sample_path, 'rb') as fh:
                pkg.package_image.save('sample-kraft-box.jpg', File(fh), save=False)
            pkg.save()
            m = Measurement.objects.create(package=pkg, calibration_inputs={'reference_mode': 'auto', 'content_density_key': 'consumer_goods'})
            run_measurement_analysis(m, inputs=m.calibration_inputs)

        # 2. Additional realistic CV-analyzed packages spread over the past 10 days
        specs = [
            (demo, 'Compact Mailer #104', 260, 170, (212, 206, 198), 'manual', 21.0, 8.0, 9, 'apparel_textiles'),
            (demo, 'Electronics Carton #209', 420, 290, (175, 134, 94), 'manual', 36.5, 18.0, 7, 'electronics'),
            (demo, 'Export Heavy Box #312', 520, 380, (162, 122, 84), 'manual', 58.0, 34.0, 5, 'books_paper'),
            (demo, 'Apparel Poly Mailer #418', 320, 230, (226, 228, 232), 'manual', 28.0, 7.5, 3, 'apparel_textiles'),
            (ops, 'Nordic Home Kit #501', 460, 310, (182, 144, 106), 'manual', 42.0, 22.0, 2, 'consumer_goods'),
            (ops, 'Bulk Crate Dispatch #615', 580, 400, (148, 114, 78), 'manual', 82.0, 46.0, 1, 'dense_hardware'),
        ]

        for user, name, bw, bh, color, ref_mode, known_l, known_h, days_ago, density in specs:
            jpg_bytes = _render_synthetic_package_jpeg(bw, bh, box_rgb=color, add_card=(ref_mode == 'auto'))
            pkg = Package(user=user, package_name=name, package_type='Auto Detect')
            pkg.package_image.save(f'{name.lower().replace(" ", "_")}.jpg', ContentFile(jpg_bytes), save=False)
            pkg.save()
            inputs = {
                'reference_mode': ref_mode,
                'known_dimension_value': known_l,
                'known_dimension_unit': 'cm',
                'known_dimension_axis': 'length',
                'known_height_value': known_h,
                'known_height_unit': 'cm',
                'content_density_key': density,
            }
            m = Measurement.objects.create(package=pkg, calibration_inputs=inputs)
            run_measurement_analysis(m, inputs=inputs)
            target_ts = now - timedelta(days=days_ago)
            Measurement.objects.filter(pk=m.pk).update(created_at=target_ts)
            Package.objects.filter(pk=pkg.pk).update(created_at=target_ts)

        self.stdout.write(self.style.SUCCESS('Seeded PackVision AI successfully!'))
        self.stdout.write('  Admin login:    admin@packvision.ai / AdminPass123!')
        self.stdout.write('  Customer login: demo@packvision.ai  / DemoPass123!')
