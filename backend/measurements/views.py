import os
from django.conf import settings
from django.core.exceptions import ValidationError as DjangoValidationError
from django.core.files import File
from rest_framework import generics, parsers, permissions, status, views
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle

from accounts.permissions import IsAdminRole, IsOwnerOrAdmin
from analytics.models import record_audit_event
from packages.models import Package, PackageImage
from packages.validators import validate_uploaded_image
from .models import Measurement, ShippingRule
from .serializers import MeasurementSerializer, RecalculateSerializer, ShippingRuleSerializer
from .services import get_active_shipping_thresholds, run_measurement_analysis
from .csv_export import build_measurements_csv_response


class AnalyzePackageView(views.APIView):
    """Upload one or more package images (or use the bundled calibration sample) and run full CV analysis."""

    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [parsers.MultiPartParser, parsers.FormParser, parsers.JSONParser]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'upload'

    def post(self, request):
        use_sample = str(request.data.get('use_sample', '')).lower() in ('true', '1', 'yes')
        primary_image = request.FILES.get('image')

        if not primary_image and not use_sample:
            return Response(
                {'detail': 'Please upload a package image (JPG, JPEG, PNG, or WEBP).'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if primary_image:
            try:
                validate_uploaded_image(primary_image)
            except DjangoValidationError as exc:
                return Response({'detail': ' '.join(exc.messages)}, status=status.HTTP_400_BAD_REQUEST)

        # Validate any additional view images (multi-view height estimation)
        extra_files = request.FILES.getlist('additional_images')
        for ef in extra_files[:4]:
            try:
                validate_uploaded_image(ef)
            except DjangoValidationError as exc:
                return Response({'detail': f'Additional view rejected: {" ".join(exc.messages)}'}, status=status.HTTP_400_BAD_REQUEST)

        package_name = (request.data.get('package_name') or '').strip() or ('Sample Kraft Box' if use_sample else 'Untitled Package')
        package_type = (request.data.get('package_type') or '').strip() or 'Auto Detect'
        notes = (request.data.get('notes') or '').strip()

        package = Package(
            user=request.user,
            package_name=package_name,
            package_type=package_type,
            notes=notes,
        )

        if use_sample and not primary_image:
            sample_path = os.path.join(settings.SAMPLE_MEDIA_DIR, 'sample-kraft-box.jpg')
            if not os.path.exists(sample_path):
                return Response({'detail': 'Sample package image is not available.'}, status=status.HTTP_404_NOT_FOUND)
            with open(sample_path, 'rb') as fh:
                package.package_image.save('sample-kraft-box.jpg', File(fh), save=False)
        else:
            package.package_image = primary_image
        package.save()

        for ef in extra_files[:4]:
            PackageImage.objects.create(package=package, image=ef, view_type='side')

        calibration_inputs = {
            'reference_mode': request.data.get('reference_mode', 'auto'),
            'known_dimension_value': request.data.get('known_dimension_value'),
            'known_dimension_unit': request.data.get('known_dimension_unit', 'cm'),
            'known_dimension_axis': request.data.get('known_dimension_axis', 'length'),
            'known_height_value': request.data.get('known_height_value'),
            'known_height_unit': request.data.get('known_height_unit', 'cm'),
            'card_width_cm': request.data.get('card_width_cm', 8.56),
            'card_height_cm': request.data.get('card_height_cm', 5.398),
            'user_weight_kg': request.data.get('user_weight_kg'),
            'content_density_key': request.data.get('content_density_key', ''),
        }

        measurement = Measurement.objects.create(
            package=package,
            processing_status=Measurement.ProcessingStatus.PENDING,
            calibration_inputs=calibration_inputs,
        )

        run_measurement_analysis(measurement, inputs=calibration_inputs)
        serializer = MeasurementSerializer(measurement, context={'request': request})
        http_status = status.HTTP_201_CREATED
        return Response(serializer.data, status=http_status)


class MeasurementListView(generics.ListAPIView):
    """Customer's own measurements (admins may pass ?scope=all)."""

    permission_classes = [permissions.IsAuthenticated]
    serializer_class = MeasurementSerializer
    filterset_fields = ['shipping_category', 'processing_status', 'calibration_method', 'is_saved']
    search_fields = ['package__package_code', 'package__package_name', 'detected_package_type', 'package__user__email']
    ordering_fields = ['created_at', 'volume_litres', 'confidence_score', 'length_cm']

    def get_queryset(self):
        qs = Measurement.objects.select_related('package', 'package__user').prefetch_related('package__additional_views')
        user = self.request.user
        scope = self.request.query_params.get('scope')
        if scope == 'all' and (user.role == 'admin' or user.is_superuser):
            pass
        else:
            qs = qs.filter(package__user=user)

        date_from = self.request.query_params.get('date_from')
        date_to = self.request.query_params.get('date_to')
        if date_from:
            qs = qs.filter(created_at__date__gte=date_from)
        if date_to:
            qs = qs.filter(created_at__date__lte=date_to)
        return qs


class MeasurementDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [permissions.IsAuthenticated, IsOwnerOrAdmin]
    serializer_class = MeasurementSerializer
    queryset = Measurement.objects.select_related('package', 'package__user').prefetch_related('package__additional_views')

    def perform_destroy(self, instance):
        pkg = instance.package
        instance.delete()
        if not pkg.measurements.exists():
            pkg.delete()


class MeasurementRecalculateView(views.APIView):
    permission_classes = [permissions.IsAuthenticated, IsOwnerOrAdmin]

    def post(self, request, pk: int):
        try:
            measurement = Measurement.objects.select_related('package', 'package__user').get(pk=pk)
        except Measurement.DoesNotExist:
            return Response({'detail': 'Measurement not found.'}, status=status.HTTP_404_NOT_FOUND)

        self.check_object_permissions(request, measurement)
        serializer = RecalculateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        merged = dict(measurement.calibration_inputs or {})
        merged.update(serializer.validated_data)

        run_measurement_analysis(measurement, inputs=merged)
        return Response(MeasurementSerializer(measurement, context={'request': request}).data, status=status.HTTP_200_OK)


class MeasurementSaveToggleView(views.APIView):
    permission_classes = [permissions.IsAuthenticated, IsOwnerOrAdmin]

    def post(self, request, pk: int):
        try:
            measurement = Measurement.objects.select_related('package').get(pk=pk)
        except Measurement.DoesNotExist:
            return Response({'detail': 'Measurement not found.'}, status=status.HTTP_404_NOT_FOUND)
        self.check_object_permissions(request, measurement)
        measurement.is_saved = bool(request.data.get('is_saved', True))
        measurement.save(update_fields=['is_saved'])
        return Response(MeasurementSerializer(measurement, context={'request': request}).data, status=status.HTTP_200_OK)


class ShippingThresholdsView(views.APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        return Response(get_active_shipping_thresholds(), status=status.HTTP_200_OK)


class IndicativeShippingCostView(views.APIView):
    """Estimate indicative shipping cost using admin-configured DB rules (never live courier quotes)."""

    permission_classes = [permissions.AllowAny]

    def post(self, request):
        try:
            length_cm = float(request.data.get('length_cm', 0))
            width_cm = float(request.data.get('width_cm', 0))
            height_cm = float(request.data.get('height_cm', 0))
            actual_weight_kg = float(request.data.get('actual_weight_kg', 0) or 0)
        except (TypeError, ValueError):
            return Response({'detail': 'Dimensions and weight must be valid numbers.'}, status=status.HTTP_400_BAD_REQUEST)

        if length_cm <= 0 or width_cm <= 0 or height_cm <= 0:
            return Response({'detail': 'Length, width, and height must be greater than zero.'}, status=status.HTTP_400_BAD_REQUEST)

        from computer_vision.classification import classify_shipping_category

        volume_cm3 = length_cm * width_cm * height_cm
        volume_litres = volume_cm3 / 1000.0
        rules = get_active_shipping_thresholds()
        classified = classify_shipping_category(length_cm, width_cm, height_cm, volume_litres, thresholds=rules)
        matched = next((r for r in rules if r['category'] == classified.category), rules[-1])

        divisor = max(500.0, float(matched.get('volumetric_divisor', 5000.0)))
        dim_weight_kg = volume_cm3 / divisor
        billable_kg = max(actual_weight_kg, dim_weight_kg)
        estimated_cost = (
            float(matched.get('base_rate', 5.0))
            + billable_kg * float(matched.get('per_kg_rate', 2.0))
            + float(matched.get('handling_fee', 0.0))
        )

        return Response({
            'shipping_category': classified.category,
            'dimensional_size': classified.dimensional_size,
            'volume_cm3': round(volume_cm3, 2),
            'volume_litres': round(volume_litres, 3),
            'volumetric_divisor': divisor,
            'dim_weight_kg': round(dim_weight_kg, 2),
            'billable_weight_kg': round(billable_kg, 2),
            'indicative_cost': round(estimated_cost, 2),
            'disclaimer': (
                'Indicative estimate calculated from administrator-configured rates only. '
                'Verify final pricing directly with your shipping carrier.'
            ),
        }, status=status.HTTP_200_OK)


class AdminShippingRuleListCreateView(generics.ListCreateAPIView):
    permission_classes = [IsAdminRole]
    serializer_class = ShippingRuleSerializer
    pagination_class = None

    def get_queryset(self):
        get_active_shipping_thresholds()
        return ShippingRule.objects.all()


class AdminShippingRuleDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [IsAdminRole]
    serializer_class = ShippingRuleSerializer
    queryset = ShippingRule.objects.all()

    def perform_update(self, serializer):
        rule = serializer.save()
        record_audit_event(
            self.request.user,
            'shipping_rule_updated',
            'ShippingRule',
            rule.id,
            f'Updated {rule.category} rule (max {rule.max_length_cm} cm, {rule.max_volume_litres} L).',
        )


class AdminMeasurementListView(generics.ListAPIView):
    permission_classes = [IsAdminRole]
    serializer_class = MeasurementSerializer
    filterset_fields = ['shipping_category', 'processing_status', 'calibration_method']
    search_fields = ['package__package_code', 'package__package_name', 'package__user__email', 'detected_package_type']
    ordering_fields = ['created_at', 'volume_litres', 'confidence_score', 'processing_time_ms']

    def get_queryset(self):
        qs = Measurement.objects.select_related('package', 'package__user').prefetch_related('package__additional_views')
        date_from = self.request.query_params.get('date_from')
        date_to = self.request.query_params.get('date_to')
        if date_from:
            qs = qs.filter(created_at__date__gte=date_from)
        if date_to:
            qs = qs.filter(created_at__date__lte=date_to)
        return qs


class MeasurementExportCSVView(views.APIView):
    """Export the authenticated customer's measurements as a downloadable CSV."""

    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        qs = Measurement.objects.filter(package__user=request.user).order_by('-created_at')
        category = request.query_params.get('shipping_category')
        if category:
            qs = qs.filter(shipping_category=category)
        return build_measurements_csv_response(qs, filename='my-packvision-measurements.csv')


class AdminMeasurementExportCSVView(views.APIView):
    """Export all platform measurements as a downloadable CSV (Admin only)."""

    permission_classes = [IsAdminRole]

    def get(self, request):
        qs = Measurement.objects.all().order_by('-created_at')
        category = request.query_params.get('shipping_category')
        if category:
            qs = qs.filter(shipping_category=category)
        return build_measurements_csv_response(qs, filename='all-packvision-measurements.csv')


class MeasurementExportJSONView(views.APIView):
    """Export the authenticated customer's measurements as structured JSON."""

    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        qs = Measurement.objects.filter(package__user=request.user).select_related('package').order_by('-created_at')
        records = [
            {
                'package_code': m.package.package_code,
                'package_name': m.package.package_name,
                'package_type': m.detected_package_type or m.package.package_type,
                'length_cm': m.length_cm,
                'width_cm': m.width_cm,
                'height_cm': m.height_cm,
                'volume_cm3': m.volume_cm3,
                'volume_litres': m.volume_litres,
                'dim_weight_kg': m.dim_weight_kg,
                'shipping_category': m.shipping_category,
                'confidence_score': m.confidence_score,
                'calibration_method': m.calibration_method,
                'processing_status': m.processing_status,
                'created_at': m.created_at.isoformat(),
            }
            for m in qs
        ]
        return Response({'count': len(records), 'measurements': records}, status=status.HTTP_200_OK)
