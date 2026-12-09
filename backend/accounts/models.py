from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    SEEKER = "seeker"
    COMPANY = "company"
    ROLE_CHOICES = [(SEEKER, "Student / Job seeker"), (COMPANY, "Company")]

    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default=SEEKER)
    phone = models.CharField(max_length=20, blank=True)
    skills = models.CharField(max_length=500, blank=True, help_text="Comma separated")
    education = models.CharField(max_length=200, blank=True)
    headline = models.CharField(max_length=150, blank=True, default="")
    location = models.CharField(max_length=120, blank=True, default="")
    about = models.TextField(blank=True, default="")
    experience_level = models.CharField(max_length=30, blank=True, default="")
    job_preference = models.CharField(max_length=12, blank=True, default="any")  # any / job / internship
    expected_salary = models.CharField(max_length=60, blank=True, default="")
    languages = models.CharField(max_length=200, blank=True, default="")
    linkedin = models.CharField(max_length=200, blank=True, default="")
    github = models.CharField(max_length=200, blank=True, default="")
    portfolio = models.CharField(max_length=200, blank=True, default="")
    profile_resume = models.FileField(upload_to="profile_resumes/", blank=True)

    def skill_set(self):
        return {s.strip().lower() for s in self.skills.split(",") if s.strip()}


class Company(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="company")
    name = models.CharField(max_length=150)
    website = models.URLField(blank=True)
    industry = models.CharField(max_length=100, blank=True, default="")
    size = models.CharField(max_length=40, blank=True, default="")
    location = models.CharField(max_length=120, blank=True)
    description = models.TextField(blank=True)

    def __str__(self):
        return self.name
