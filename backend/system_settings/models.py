from django.db import models


class SystemSetting(models.Model):
    """Key-value configuration persisted for administrator system governance."""

    key = models.CharField(max_length=80, unique=True, db_index=True)
    value = models.TextField(blank=True, default='')
    description = models.CharField(max_length=240, blank=True, default='')
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['key']

    def __str__(self) -> str:
        return f'{self.key}={self.value[:40]}'
