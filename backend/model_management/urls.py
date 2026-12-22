from django.urls import path
from .views import (
    ModelEvaluationHistoryView,
    ModelVersionDetailView,
    ModelVersionListCreateView,
    ModelVersionToggleActiveView,
)

urlpatterns = [
    path('', ModelVersionListCreateView.as_view(), name='model-version-list'),
    path('evaluations/', ModelEvaluationHistoryView.as_view(), name='model-evaluation-history'),
    path('<int:pk>/', ModelVersionDetailView.as_view(), name='model-version-detail'),
    path('<int:pk>/toggle/', ModelVersionToggleActiveView.as_view(), name='model-version-toggle'),
]
