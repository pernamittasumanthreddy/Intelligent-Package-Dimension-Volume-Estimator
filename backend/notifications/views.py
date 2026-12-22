from rest_framework import permissions, status, views
from rest_framework.response import Response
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
