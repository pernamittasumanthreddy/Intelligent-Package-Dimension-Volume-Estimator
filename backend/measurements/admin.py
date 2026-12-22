from django.contrib import admin
from .models import Measurement, ShippingRule

admin.site.register(Measurement)
admin.site.register(ShippingRule)
