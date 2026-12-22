from rest_framework import serializers
from packages.models import Package, PackageImage
from .models import Measurement, ShippingRule


class ShippingRuleSerializer(serializers.ModelSerializer):
    class Meta:
        model = ShippingRule
        fields = [
            'id',
            'category',
            'sort_order',
            'max_length_cm',
            'max_volume_litres',
            'max_length_plus_girth_cm',
            'dimensional_size',
            'suggested_packaging_class',
            'description',
            'volumetric_divisor',
            'base_rate',
            'per_kg_rate',
            'handling_fee',
            'updated_at',
        ]
        read_only_fields = ['id', 'updated_at']


class PackageImageSerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = PackageImage
        fields = ['id', 'view_type', 'image', 'image_url', 'uploaded_at']
        read_only_fields = ['id', 'image_url', 'uploaded_at']

    def get_image_url(self, obj):
        request = self.context.get('request')
        if obj.image and hasattr(obj.image, 'url'):
            return request.build_absolute_uri(obj.image.url) if request else obj.image.url
        return None


class PackageSerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()
    additional_views = PackageImageSerializer(many=True, read_only=True)
    owner_email = serializers.CharField(source='user.email', read_only=True)
    owner_name = serializers.CharField(source='user.full_name', read_only=True)

    class Meta:
        model = Package
        fields = [
            'id',
            'package_code',
            'package_name',
            'package_type',
            'package_shape',
            'notes',
            'image_url',
            'additional_views',
            'owner_email',
            'owner_name',
            'created_at',
            'updated_at',
        ]

    def get_image_url(self, obj):
        request = self.context.get('request')
        if obj.package_image and hasattr(obj.package_image, 'url'):
            return request.build_absolute_uri(obj.package_image.url) if request else obj.package_image.url
        return None


class MeasurementSerializer(serializers.ModelSerializer):
    package = PackageSerializer(read_only=True)
    annotated_image_url = serializers.SerializerMethodField()

    class Meta:
        model = Measurement
        fields = [
            'id',
            'package',
            'length_cm',
            'width_cm',
            'height_cm',
            'volume_cm3',
            'volume_litres',
            'girth_cm',
            'length_plus_girth_cm',
            'dim_weight_kg',
            'user_weight_kg',
            'weight_category',
            'weight_basis',
            'shipping_category',
            'dimensional_size',
            'suggested_packaging_class',
            'confidence_score',
            'calibration_method',
            'calibration_label',
            'px_per_cm',
            'height_source',
            'uncertainty_pct',
            'orientation_deg',
            'detected_package_type',
            'package_type_confidence',
            'detected_shape',
            'annotated_image_url',
            'processing_status',
            'status_message',
            'processing_time_ms',
            'model_version_label',
            'is_saved',
            'analysis_metadata',
            'calibration_inputs',
            'created_at',
            'updated_at',
        ]

    def get_annotated_image_url(self, obj):
        request = self.context.get('request')
        if obj.annotated_image and hasattr(obj.annotated_image, 'url'):
            return request.build_absolute_uri(obj.annotated_image.url) if request else obj.annotated_image.url
        return None


class RecalculateSerializer(serializers.Serializer):
    reference_mode = serializers.ChoiceField(choices=['auto', 'card', 'manual'], default='auto')
    known_dimension_value = serializers.FloatField(required=False, allow_null=True, min_value=0.1)
    known_dimension_unit = serializers.ChoiceField(choices=['cm', 'mm', 'in', 'm'], default='cm')
    known_dimension_axis = serializers.ChoiceField(choices=['length', 'width'], default='length')
    known_height_value = serializers.FloatField(required=False, allow_null=True, min_value=0.1)
    known_height_unit = serializers.ChoiceField(choices=['cm', 'mm', 'in', 'm'], default='cm')
    card_width_cm = serializers.FloatField(required=False, default=8.56, min_value=0.5)
    card_height_cm = serializers.FloatField(required=False, default=5.398, min_value=0.5)
    user_weight_kg = serializers.FloatField(required=False, allow_null=True, min_value=0.01)
    content_density_key = serializers.CharField(required=False, allow_blank=True, default='')
