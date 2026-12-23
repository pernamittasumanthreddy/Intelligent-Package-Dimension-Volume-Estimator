from rest_framework import permissions, status, views
from rest_framework.response import Response
from accounts.models import User
from accounts.permissions import IsAdminRole
from analytics.models import record_audit_event
from .models import Notification


class NotificationListView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        qs = Notification.objects.filter(user=request.user)
        unread_count = qs.filter(is_read=False).count()
        items = [
            {
                'id': n.id,
                'title': n.title,
                'message': n.message,
                'level': n.level,
                'link_path': n.link_path,
                'is_read': n.is_read,
                'created_at': n.created_at.isoformat(),
            }
            for n in qs[:60]
        ]
        return Response({'results': items, 'unread_count': unread_count}, status=status.HTTP_200_OK)


class NotificationMarkReadView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk: int):
        updated = Notification.objects.filter(pk=pk, user=request.user).update(is_read=True)
        if not updated:
            return Response({'detail': 'Notification not found.'}, status=status.HTTP_404_NOT_FOUND)
        return Response({'detail': 'Marked as read.'}, status=status.HTTP_200_OK)


class NotificationMarkAllReadView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        count = Notification.objects.filter(user=request.user, is_read=False).update(is_read=True)
        return Response({'marked_read': count}, status=status.HTTP_200_OK)


class AdminBroadcastNotificationView(views.APIView):
    """Send an operational announcement notification to all active customers (Admin only)."""

    permission_classes = [IsAdminRole]

    def post(self, request):
        title = str(request.data.get('title', '')).strip()
        message = str(request.data.get('message', '')).strip()
        level = str(request.data.get('level', 'info')).strip() or 'info'
        if not title or not message:
            return Response({'detail': 'Both title and message are required.'}, status=status.HTTP_400_BAD_REQUEST)
        if level not in ('info', 'success', 'warning', 'error'):
            level = 'info'

        recipients = list(User.objects.filter(account_status=User.AccountStatus.ACTIVE))
        Notification.objects.bulk_create([
            Notification(user=u, title=title, message=message, level=level, link_path='/dashboard')
            for u in recipients
        ])
        record_audit_event(
            request.user,
            'broadcast_sent',
            'Notification',
            len(recipients),
            f'Broadcast "{title}" to {len(recipients)} active users.',
        )
        return Response({'sent_count': len(recipients)}, status=status.HTTP_201_CREATED)
