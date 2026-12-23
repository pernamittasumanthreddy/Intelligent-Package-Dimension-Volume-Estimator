from django.urls import path
from .views import (
    AdminBroadcastNotificationView,
    NotificationListView,
    NotificationMarkAllReadView,
    NotificationMarkReadView,
)

urlpatterns = [
    path('', NotificationListView.as_view(), name='notification-list'),
    path('read-all/', NotificationMarkAllReadView.as_view(), name='notification-read-all'),
    path('<int:pk>/read/', NotificationMarkReadView.as_view(), name='notification-read'),
    path('admin/broadcast/', AdminBroadcastNotificationView.as_view(), name='admin-notification-broadcast'),
]
