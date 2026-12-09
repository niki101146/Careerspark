from django.contrib import admin
from .models import Application, Interview, Job

admin.site.register(Job)
admin.site.register(Application)
admin.site.register(Interview)
