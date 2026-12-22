from rest_framework import generics, permissions
from accounts.permissions import IsOwnerOrAdmin
from measurements.serializers import PackageSerializer
from .models import Package


class PackageListView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = PackageSerializer
    search_fields = ['package_code', 'package_name', 'package_type']

    def get_queryset(self):
        return Package.objects.filter(user=self.request.user).prefetch_related('additional_views')


class PackageDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [permissions.IsAuthenticated, IsOwnerOrAdmin]
    serializer_class = PackageSerializer
    queryset = Package.objects.prefetch_related('additional_views')
