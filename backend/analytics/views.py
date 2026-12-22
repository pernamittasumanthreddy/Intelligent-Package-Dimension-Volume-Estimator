from datetime import timedelta
from django.db.models import Avg, Count, Q
from django.db.models.functions import TruncDate
from django.utils import timezone
from rest_framework import permissions, status, views
from rest_framework.response import Response

from accounts.models import User
from accounts.permissions import IsAdminRole
from measurements.models import Measurement
from measurements.serializers import MeasurementSerializer
from .models import AuditLog


class CustomerDashboardAnalyticsView(views.APIView):
    """Real database-backed analytics scoped strictly to the authenticated customer."""

    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        qs = Measurement.objects.filter(package__user=request.user).select_related('package')
        completed = qs.filter(processing_status=Measurement.ProcessingStatus.COMPLETED)

        total_packages = qs.count()
        successful = completed.count()
        avg_vol_litres = completed.aggregate(avg=Avg('volume_litres'))['avg'] or 0.0
        avg_confidence = completed.aggregate(avg=Avg('confidence_score'))['avg'] or 0.0

        cat_counts = {
            'Small': completed.filter(shipping_category='Small').count(),
            'Medium': completed.filter(shipping_category='Medium').count(),
            'Large': completed.filter(shipping_category='Large').count(),
            'Extra Large': completed.filter(shipping_category='Extra Large').count(),
        }

        category_distribution = [
            {'name': k, 'value': v} for k, v in cat_counts.items()
        ]

        # Volume trend across recent completed measurements
        volume_series = [
            {
                'code': m.package.package_code,
                'date': m.created_at.strftime('%b %d'),
                'volume_litres': round(float(m.volume_litres or 0.0), 2),
                'volume_cm3': round(float(m.volume_cm3 or 0.0), 0),
                'category': m.shipping_category,
            }
            for m in completed.order_by('created_at')[:16]
        ]

        recent = MeasurementSerializer(
            qs.order_by('-created_at')[:6], many=True, context={'request': request}
        ).data

        return Response(
            {
                'summary': {
                    'total_packages_analyzed': total_packages,
                    'successful_measurements': successful,
                    'average_volume_litres': round(float(avg_vol_litres), 2),
                    'average_confidence_pct': round(float(avg_confidence) * 100.0, 1),
                    'small_packages': cat_counts['Small'],
                    'medium_packages': cat_counts['Medium'],
                    'large_packages': cat_counts['Large'],
                    'extra_large_packages': cat_counts['Extra Large'],
                },
                'category_distribution': category_distribution,
                'volume_series': volume_series,
                'recent_measurements': recent,
            },
            status=status.HTTP_200_OK,
        )


class AdminDashboardAnalyticsView(views.APIView):
    """Real database-backed platform-wide analytics for administrators."""

    permission_classes = [IsAdminRole]

    def get(self, request):
        now = timezone.now()
        today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)
        month_start = now - timedelta(days=30)

        all_users = User.objects.count()
        all_measurements = Measurement.objects.all()
        completed = all_measurements.filter(processing_status=Measurement.ProcessingStatus.COMPLETED)

        total_m = all_measurements.count()
        success_m = completed.count()
        daily_m = all_measurements.filter(created_at__gte=today_start).count()
        monthly_m = all_measurements.filter(created_at__gte=month_start).count()
        avg_proc_ms = all_measurements.aggregate(avg=Avg('processing_time_ms'))['avg'] or 0.0
        success_rate = round((success_m / total_m) * 100.0, 1) if total_m > 0 else 0.0

        most_common_type_row = (
            completed.exclude(detected_package_type='')
            .values('detected_package_type')
            .annotate(total=Count('id'))
            .order_by('-total')
            .first()
        )
        most_common_type = most_common_type_row['detected_package_type'] if most_common_type_row else 'N/A'

        # Shipping category distribution
        cat_rows = (
            completed.exclude(shipping_category='')
            .values('shipping_category')
            .annotate(value=Count('id'))
            .order_by('-value')
        )
        classification_distribution = [
            {'name': r['shipping_category'], 'value': r['value']} for r in cat_rows
        ]

        # Package type distribution
        type_rows = (
            completed.exclude(detected_package_type='')
            .values('detected_package_type')
            .annotate(value=Count('id'))
            .order_by('-value')
        )
        package_type_distribution = [
            {'name': r['detected_package_type'], 'value': r['value']} for r in type_rows
        ]

        # Daily upload trend (last 14 days)
        trend_start = (now - timedelta(days=13)).date()
        grouped_days = {
            row['day']: row['total']
            for row in all_measurements.filter(created_at__date__gte=trend_start)
            .annotate(day=TruncDate('created_at'))
            .values('day')
            .annotate(total=Count('id'))
        }
        daily_trends = []
        for offset in range(14):
            day = trend_start + timedelta(days=offset)
            daily_trends.append({'date': day.strftime('%b %d'), 'uploads': int(grouped_days.get(day, 0))})

        # Confidence score buckets
        buckets = [
            {'range': '0–40%', 'count': all_measurements.filter(confidence_score__lt=0.40).count()},
            {'range': '40–60%', 'count': all_measurements.filter(confidence_score__gte=0.40, confidence_score__lt=0.60).count()},
            {'range': '60–80%', 'count': all_measurements.filter(confidence_score__gte=0.60, confidence_score__lt=0.80).count()},
            {'range': '80–100%', 'count': all_measurements.filter(confidence_score__gte=0.80).count()},
        ]

        return Response(
            {
                'summary': {
                    'total_users': all_users,
                    'total_measurements': total_m,
                    'daily_measurements': daily_m,
                    'monthly_measurements': monthly_m,
                    'most_common_package_type': most_common_type,
                    'success_rate_pct': success_rate,
                    'avg_processing_time_ms': round(float(avg_proc_ms), 0),
                },
                'classification_distribution': classification_distribution,
                'package_type_distribution': package_type_distribution,
                'daily_trends': daily_trends,
                'confidence_distribution': buckets,
            },
            status=status.HTTP_200_OK,
        )


class AdminAuditLogListView(views.APIView):
    """Return persistent admin governance activity logs (Admin only)."""

    permission_classes = [IsAdminRole]

    def get(self, request):
        qs = AuditLog.objects.all()
        action_filter = request.query_params.get('action')
        search = request.query_params.get('search')
        if action_filter:
            qs = qs.filter(action=action_filter)
        if search:
            qs = qs.filter(Q(summary__icontains=search) | Q(actor_email__icontains=search))

        logs = [
            {
                'id': log.id,
                'actor_email': log.actor_email,
                'action': log.action,
                'target_type': log.target_type,
                'target_id': log.target_id,
                'summary': log.summary,
                'created_at': log.created_at.isoformat(),
            }
            for log in qs[:100]
        ]
        return Response({'results': logs, 'count': qs.count()}, status=status.HTTP_200_OK)
