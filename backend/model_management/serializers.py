from rest_framework import serializers
from .models import ModelVersion


class ModelVersionSerializer(serializers.ModelSerializer):
    uploaded_by_email = serializers.CharField(source='uploaded_by.email', read_only=True, default='System')

    class Meta:
        model = ModelVersion
        fields = [
            'id',
            'model_name',
            'version',
            'architecture',
            'description',
            'artifact_file',
            'accuracy_metrics',
            'status',
            'uploaded_by_email',
            'uploaded_at',
        ]
        read_only_fields = ['id', 'uploaded_by_email', 'uploaded_at']
