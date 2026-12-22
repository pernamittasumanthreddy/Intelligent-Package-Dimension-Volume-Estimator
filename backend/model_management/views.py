from rest_framework import generics, permissions, status, views
from rest_framework.response import Response

from accounts.permissions import IsAdminRole
from analytics.models import record_audit_event
from measurements.models import Measurement
from .models import ModelVersion
from .serializers import ModelVersionSerializer


class ModelVersionListCreateView(generics.ListCreateAPIView):
    queryset = ModelVersion.objects.select_related('uploaded_by').all()
    serializer_class = ModelVersionSerializer

    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.IsAuthenticated()]
        return [IsAdminRole()]

    def perform_create(self, serializer):
        instance = serializer.save(uploaded_by=self.request.user)
        if instance.status == ModelVersion.Status.ACTIVE:
            ModelVersion.objects.exclude(pk=instance.pk).filter(status=ModelVersion.Status.ACTIVE).update(
                status=ModelVersion.Status.INACTIVE
            )


class ModelVersionDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [IsAdminRole]
    queryset = ModelVersion.objects.all()
    serializer_class = ModelVersionSerializer


class ModelVersionToggleActiveView(views.APIView):
    permission_classes = [IsAdminRole]

    def post(self, request, pk: int):
        try:
            mv = ModelVersion.objects.get(pk=pk)
        except ModelVersion.DoesNotExist:
            return Response({'detail': 'Model version not found.'}, status=status.HTTP_404_NOT_FOUND)

        action = request.data.get('action', 'activate')
        if action == 'deactivate':
            mv.status = ModelVersion.Status.INACTIVE
            mv.save(update_fields=['status'])
        else:
            ModelVersion.objects.exclude(pk=mv.pk).filter(status=ModelVersion.Status.ACTIVE).update(
                status=ModelVersion.Status.INACTIVE
            )
            mv.status = ModelVersion.Status.ACTIVE
            mv.save(update_fields=['status'])
        record_audit_event(
            request.user,
            'model_status_changed',
            'ModelVersion',
            mv.id,
            f'Set {mv.model_name} v{mv.version} status to {mv.status}.',
        )
        return Response(ModelVersionSerializer(mv).data, status=status.HTTP_200_OK)


class ModelEvaluationHistoryView(views.APIView):
    permission_classes = [IsAdminRole]

    def get(self, request):
        versions = ModelVersion.objects.all()
        data = []
        for v in versions:
            runs = Measurement.objects.filter(model_version_label=f'{v.model_name} v{v.version}')
            total = runs.count()
            completed = runs.filter(processing_status=Measurement.ProcessingStatus.COMPLETED).count()
            data.append({
                'id': v.id,
                'model_name': v.model_name,
                'version': v.version,
                'status': v.status,
                'metrics': v.accuracy_metrics,
                'total_inferences': total,
                'successful_inferences': completed,
                'success_rate': round((completed / total) * 100.0, 1) if total > 0 else None,
            })
        return Response(data, status=status.HTTP_200_OK)


class LocalModelBenchmarkView(views.APIView):
    """Return real held-out evaluation metrics and confusion matrix stored in the local classifier artifact."""

    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        import os
        import pickle
        from computer_vision.model_training import DEFAULT_ARTIFACT_PATH

        if not os.path.exists(DEFAULT_ARTIFACT_PATH):
            return Response({'detail': 'Local model artifact not trained yet.'}, status=status.HTTP_404_NOT_FOUND)
        with open(DEFAULT_ARTIFACT_PATH, 'rb') as fh:
            bundle = pickle.load(fh)
        return Response({
            'engine': bundle.get('engine', 'unknown'),
            'classes': bundle.get('classes', []),
            'metrics': bundle.get('metrics', {}),
        }, status=status.HTTP_200_OK)
