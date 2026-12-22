from django.contrib import admin
from .models import Package, PackageImage

admin.site.register(Package)
admin.site.register(PackageImage)
