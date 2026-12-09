from django.conf import settings
from django.db import models


class Resume(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="resume")
    template = models.CharField(max_length=20, blank=True, default="")
    full_name = models.CharField(max_length=120, blank=True, default="")
    headline = models.CharField(max_length=150, blank=True)
    summary = models.TextField(blank=True)
    email = models.CharField(max_length=120, blank=True, default="")
    phone = models.CharField(max_length=40, blank=True, default="")
    location = models.CharField(max_length=120, blank=True, default="")
    linkedin = models.CharField(max_length=200, blank=True, default="")
    website = models.CharField(max_length=200, blank=True, default="")
    photo = models.TextField(blank=True, default="")             # small JPEG as data URL
    skills = models.CharField(max_length=500, blank=True, help_text="Comma separated")
    skill_levels = models.JSONField(default=dict, blank=True)    # {"python": 4}
    languages = models.CharField(max_length=300, blank=True, default="")
    interests = models.CharField(max_length=300, blank=True, default="")
    certifications = models.TextField(blank=True, default="")    # one per line
    education = models.JSONField(default=list, blank=True)       # [{school, degree, years, details}]
    experience = models.JSONField(default=list, blank=True)      # [{role, company, years, details}]
    projects = models.JSONField(default=list, blank=True)        # [{name, details}]
    updated_at = models.DateTimeField(auto_now=True)
