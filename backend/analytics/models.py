from django.conf import settings
from django.db import models


class AuditLog(models.Model):
    """Persistent activity log recording administrative governance actions."""

    actor = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name='audit_events'
    )
    actor_email = models.CharField(max_length=254, blank=True, default='system')
    action = models.CharField(max_length=64, db_index=True)
    target_type = models.CharField(max_length=48)
    target_id = models.CharField(max_length=64, blank=True, default='')
    summary = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self) -> str:
        return f'[{self.action}] {self.actor_email}: {self.summary[:60]}'


def record_audit_event(actor, action: str, target_type: str, target_id='', summary: str = '') -> AuditLog:
    """Persist an administrative audit log event safely."""
    return AuditLog.objects.create(
        actor=actor if (actor and getattr(actor, 'is_authenticated', False)) else None,
        actor_email=getattr(actor, 'email', 'system') if actor else 'system',
        action=action,
        target_type=target_type,
        target_id=str(target_id),
        summary=summary,
    )
