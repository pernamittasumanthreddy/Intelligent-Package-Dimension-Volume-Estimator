"""Integration tests for PackVision AI REST API, auth, RBAC, upload, PDF & analytics."""
import io
import pytest
from PIL import Image
from django.core.files.uploadedfile import SimpleUploadedFile
from rest_framework.test import APIClient

from accounts.models import User


def _make_package_upload(color=(178, 138, 96), size=(640, 480)) -> SimpleUploadedFile:
    img = Image.new('RGB', size, (234, 230, 222))
    box = Image.new('RGB', (320, 200), color)
    img.paste(box, (160, 140))
    buf = io.BytesIO()
    img.save(buf, format='JPEG')
    buf.seek(0)
    return SimpleUploadedFile('parcel.jpg', buf.read(), content_type='image/jpeg')


@pytest.mark.django_db
class TestAuthAndPermissions:
    def test_register_login_and_me(self):
        client = APIClient()
        reg = client.post('/api/auth/register/', {
            'full_name': 'Taylor Logistics',
            'email': 'taylor@packvision.test',
            'phone': '+1 555 0100',
            'account_type': 'logistics',
            'password': 'StrongPassword123!',
            'confirm_password': 'StrongPassword123!',
        }, format='json')
        assert reg.status_code == 201
        assert reg.data['user']['role'] == 'customer'
        token = reg.data['tokens']['access']

        client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
        me = client.get('/api/auth/me/')
        assert me.status_code == 200
        assert me.data['email'] == 'taylor@packvision.test'

        # Customer must be denied admin endpoints
        assert client.get('/api/analytics/admin/').status_code == 403
        assert client.get('/api/auth/admin/users/').status_code == 403

    def test_rejects_mismatched_password(self):
        client = APIClient()
        res = client.post('/api/auth/register/', {
            'full_name': 'Mismatch User',
            'email': 'mismatch@packvision.test',
            'password': 'StrongPassword123!',
            'confirm_password': 'DifferentPassword123!',
        }, format='json')
        assert res.status_code == 400

    def test_deactivated_user_cannot_login(self):
        User.objects.create_user(
            email='blocked@packvision.test',
            full_name='Blocked User',
            password='StrongPassword123!',
            account_status=User.AccountStatus.INACTIVE,
        )
        client = APIClient()
        res = client.post('/api/auth/login/', {
            'email': 'blocked@packvision.test',
            'password': 'StrongPassword123!',
        }, format='json')
        assert res.status_code == 400


@pytest.mark.django_db
class TestMeasurementWorkflow:
    def test_invalid_file_upload_rejected(self):
        user = User.objects.create_user(email='u1@packvision.test', full_name='U1', password='StrongPassword123!')
        client = APIClient()
        client.force_authenticate(user=user)
        bad = SimpleUploadedFile('fake.txt', b'not an image', content_type='text/plain')
        res = client.post('/api/measurements/analyze/', {'image': bad}, format='multipart')
        assert res.status_code == 400

    def test_full_analyze_recalculate_pdf_and_isolation(self):
        owner = User.objects.create_user(email='owner@packvision.test', full_name='Owner', password='StrongPassword123!')
        other = User.objects.create_user(email='other@packvision.test', full_name='Other', password='StrongPassword123!')
        admin = User.objects.create_user(email='admin@packvision.test', full_name='Admin', password='StrongPassword123!', role=User.Role.ADMIN)

        c_owner = APIClient()
        c_owner.force_authenticate(user=owner)

        # Upload & analyze with manual calibration
        res = c_owner.post('/api/measurements/analyze/', {
            'image': _make_package_upload(),
            'package_name': 'API Test Carton',
            'reference_mode': 'manual',
            'known_dimension_value': '32',
            'known_dimension_unit': 'cm',
            'known_height_value': '14',
        }, format='multipart')
        assert res.status_code == 201
        m_id = res.data['id']
        assert res.data['processing_status'] == 'completed'
        assert res.data['volume_litres'] > 0

        # Customer analytics reflect the real DB record
        analytics = c_owner.get('/api/analytics/customer/')
        assert analytics.status_code == 200
        assert analytics.data['summary']['total_packages_analyzed'] == 1

        # Download PDF report
        pdf_res = c_owner.get(f'/api/reports/measurements/{m_id}/pdf/')
        assert pdf_res.status_code == 200
        assert pdf_res['Content-Type'] == 'application/pdf'
        assert pdf_res.content[:4] == b'%PDF'

        # Recalculate with new known length
        recalc = c_owner.post(f'/api/measurements/{m_id}/recalculate/', {
            'reference_mode': 'manual',
            'known_dimension_value': 48.0,
            'known_dimension_unit': 'cm',
            'known_height_value': 20.0,
        }, format='json')
        assert recalc.status_code == 200
        assert recalc.data['length_cm'] > 44.0

        # Another customer must NOT access owner's record
        c_other = APIClient()
        c_other.force_authenticate(user=other)
        assert c_other.get(f'/api/measurements/{m_id}/').status_code == 403
        assert c_other.delete(f'/api/measurements/{m_id}/').status_code == 403

        # Admin CAN view analytics & delete
        c_admin = APIClient()
        c_admin.force_authenticate(user=admin)
        admin_stats = c_admin.get('/api/analytics/admin/')
        assert admin_stats.status_code == 200
        assert admin_stats.data['summary']['total_measurements'] == 1
        assert c_admin.delete(f'/api/measurements/{m_id}/').status_code == 204

    def test_shipping_thresholds_and_sample_analysis(self):
        client = APIClient()
        thresholds = client.get('/api/measurements/thresholds/')
        assert thresholds.status_code == 200
        categories = [t['category'] for t in thresholds.data]
        assert categories == ['Small', 'Medium', 'Large', 'Extra Large', 'Oversized']

        est = client.post('/api/measurements/estimate-cost/', {
            'length_cm': 40, 'width_cm': 30, 'height_cm': 20, 'actual_weight_kg': 2.5,
        }, format='json')
        assert est.status_code == 200
        assert est.data['billable_weight_kg'] >= 2.5
        assert est.data['indicative_cost'] > 0
        assert 'administrator-configured' in est.data['disclaimer']

        user = User.objects.create_user(email='sample@packvision.test', full_name='Sample', password='StrongPassword123!')
        client.force_authenticate(user=user)
        sample_res = client.post('/api/measurements/analyze/', {
            'use_sample': 'true',
            'package_name': 'Bundled Studio Sample',
            'reference_mode': 'auto',
        }, format='multipart')
        assert sample_res.status_code == 201
        assert sample_res.data['processing_status'] == 'completed'
        assert sample_res.data['calibration_method'] == 'reference_card_auto'

    def test_csv_export_and_admin_rbac(self):
        owner = User.objects.create_user(email='csv@packvision.test', full_name='CSV User', password='StrongPassword123!')
        admin = User.objects.create_user(email='csvadmin@packvision.test', full_name='CSV Admin', password='StrongPassword123!', role=User.Role.ADMIN)

        c_owner = APIClient()
        c_owner.force_authenticate(user=owner)
        c_owner.post('/api/measurements/analyze/', {
            'use_sample': 'true',
            'package_name': 'CSV Sample Carton',
        }, format='multipart')

        res = c_owner.get('/api/measurements/export/csv/')
        assert res.status_code == 200
        assert 'text/csv' in res['Content-Type']
        body = res.content.decode('utf-8')
        assert 'Package ID' in body
        assert 'CSV Sample Carton' in body

        # Customer must NOT access admin CSV export
        assert c_owner.get('/api/measurements/admin/export/csv/').status_code == 403

        c_admin = APIClient()
        c_admin.force_authenticate(user=admin)
        admin_csv = c_admin.get('/api/measurements/admin/export/csv/')
        assert admin_csv.status_code == 200
        assert 'CSV Sample Carton' in admin_csv.content.decode('utf-8')

    def test_admin_shipping_rules_crud_and_rbac(self):
        customer = User.objects.create_user(email='rc@packvision.test', full_name='RC', password='StrongPassword123!')
        admin = User.objects.create_user(email='ra@packvision.test', full_name='RA', password='StrongPassword123!', role=User.Role.ADMIN)

        c_cust = APIClient()
        c_cust.force_authenticate(user=customer)
        assert c_cust.get('/api/measurements/admin/rules/').status_code == 403

        c_admin = APIClient()
        c_admin.force_authenticate(user=admin)
        rules = c_admin.get('/api/measurements/admin/rules/')
        assert rules.status_code == 200
        assert len(rules.data) == 5

        small_id = next(r['id'] for r in rules.data if r['category'] == 'Small')
        patch = c_admin.patch(f'/api/measurements/admin/rules/{small_id}/', {'max_volume_litres': 8.5}, format='json')
        assert patch.status_code == 200
        assert patch.data['max_volume_litres'] == 8.5

        public = APIClient().get('/api/measurements/thresholds/')
        small_public = next(r for r in public.data if r['category'] == 'Small')
        assert small_public['max_volume_litres'] == 8.5

    def test_health_and_api_catalog(self):
        client = APIClient()
        health = client.get('/api/health/')
        assert health.status_code == 200
        assert health.data['status'] == 'ok'
        assert health.data['database'] == 'connected'
        assert 'opencv_version' in health.data
        assert 'active_model' in health.data

        catalog = client.get('/api/catalog/')
        assert catalog.status_code == 200
        assert 'measurements' in catalog.data['endpoints']
        assert 'admin' in catalog.data['endpoints']

    def test_admin_audit_log_recording_and_rbac(self):
        target = User.objects.create_user(email='audittarget@packvision.test', full_name='Target', password='StrongPassword123!')
        admin = User.objects.create_user(email='auditadmin@packvision.test', full_name='Audit Admin', password='StrongPassword123!', role=User.Role.ADMIN)

        c_target = APIClient()
        c_target.force_authenticate(user=target)
        assert c_target.get('/api/analytics/admin/audit-logs/').status_code == 403

        c_admin = APIClient()
        c_admin.force_authenticate(user=admin)
        toggle = c_admin.post(f'/api/auth/admin/users/{target.id}/toggle-status/')
        assert toggle.status_code == 200

        logs = c_admin.get('/api/analytics/admin/audit-logs/')
        assert logs.status_code == 200
        assert logs.data['count'] >= 1
        assert logs.data['results'][0]['action'] == 'user_status_toggled'

    def test_notifications_created_on_measurement_and_mark_read(self):
        user = User.objects.create_user(email='notif@packvision.test', full_name='Notif User', password='StrongPassword123!')
        client = APIClient()
        client.force_authenticate(user=user)
        res = client.post('/api/measurements/analyze/', {'use_sample': 'true', 'package_name': 'Notif Box'}, format='multipart')
        assert res.status_code == 201

        notifs = client.get('/api/notifications/')
        assert notifs.status_code == 200
        assert notifs.data['unread_count'] == 1
        nid = notifs.data['results'][0]['id']

        assert client.post(f'/api/notifications/{nid}/read/').status_code == 200
        assert client.get('/api/notifications/').data['unread_count'] == 0

    def test_system_settings_and_storage_diagnostics_rbac(self):
        customer = User.objects.create_user(email='ss_cust@packvision.test', full_name='C', password='StrongPassword123!')
        admin = User.objects.create_user(email='ss_admin@packvision.test', full_name='A', password='StrongPassword123!', role=User.Role.ADMIN)

        c_cust = APIClient()
        c_cust.force_authenticate(user=customer)
        assert c_cust.get('/api/admin/settings/').status_code == 403
        assert c_cust.get('/api/admin/settings/storage/').status_code == 403

        c_admin = APIClient()
        c_admin.force_authenticate(user=admin)
        get_res = c_admin.get('/api/admin/settings/')
        assert get_res.status_code == 200
        assert len(get_res.data['results']) >= 4

        patch = c_admin.patch('/api/admin/settings/', {'key': 'default_volumetric_divisor', 'value': '4500'}, format='json')
        assert patch.status_code == 200
        assert patch.data['value'] == '4500'

        storage = c_admin.get('/api/admin/settings/storage/')
        assert storage.status_code == 200
        assert 'media_storage' in storage.data
        assert 'database_engine' in storage.data

    def test_printable_calibration_card_pdf(self):
        client = APIClient()
        res = client.get('/api/reports/calibration-card/pdf/')
        assert res.status_code == 200
        assert res['Content-Type'] == 'application/pdf'
        assert res.content[:4] == b'%PDF'
        assert len(res.content) > 1000

    def test_estimate_cost_validation_and_oversized(self):
        client = APIClient()
        bad = client.post('/api/measurements/estimate-cost/', {'length_cm': -5, 'width_cm': 10, 'height_cm': 10}, format='json')
        assert bad.status_code == 400

        oversized = client.post('/api/measurements/estimate-cost/', {'length_cm': 150, 'width_cm': 80, 'height_cm': 60, 'actual_weight_kg': 12}, format='json')
        assert oversized.status_code == 200
        assert oversized.data['shipping_category'] == 'Oversized'

    def test_admin_broadcast_notification_and_rbac(self):
        customer = User.objects.create_user(email='bc_u@packvision.test', full_name='BCU', password='StrongPassword123!')
        admin = User.objects.create_user(email='bc_a@packvision.test', full_name='BCA', password='StrongPassword123!', role=User.Role.ADMIN)

        c_cust = APIClient()
        c_cust.force_authenticate(user=customer)
        assert c_cust.post('/api/notifications/admin/broadcast/', {'title': 'X', 'message': 'Y'}, format='json').status_code == 403

        c_admin = APIClient()
        c_admin.force_authenticate(user=admin)
        sent = c_admin.post('/api/notifications/admin/broadcast/', {'title': 'Dock Update', 'message': 'Calibrate cards weekly.', 'level': 'info'}, format='json')
        assert sent.status_code == 201
        assert sent.data['sent_count'] >= 2

        inbox = c_cust.get('/api/notifications/')
        assert inbox.data['unread_count'] >= 1
        assert any(n['title'] == 'Dock Update' for n in inbox.data['results'])

    def test_json_export_scoped_to_owner(self):
        owner = User.objects.create_user(email='json_o@packvision.test', full_name='JO', password='StrongPassword123!')
        other = User.objects.create_user(email='json_x@packvision.test', full_name='JX', password='StrongPassword123!')

        c_owner = APIClient()
        c_owner.force_authenticate(user=owner)
        c_owner.post('/api/measurements/analyze/', {'use_sample': 'true', 'package_name': 'JSON Box'}, format='multipart')

        res = c_owner.get('/api/measurements/export/json/')
        assert res.status_code == 200
        assert res.data['count'] == 1
        assert res.data['measurements'][0]['package_name'] == 'JSON Box'

        c_other = APIClient()
        c_other.force_authenticate(user=other)
        assert c_other.get('/api/measurements/export/json/').data['count'] == 0
