from django.conf import settings
from django.db import models
from accounts.models import Company


class Job(models.Model):
    JOB, INTERNSHIP = "job", "internship"
    TYPES = [(JOB, "Job"), (INTERNSHIP, "Internship")]

    company = models.ForeignKey(Company, on_delete=models.CASCADE, related_name="jobs")
    title = models.CharField(max_length=150)
    description = models.TextField()
    location = models.CharField(max_length=120, blank=True)
    job_type = models.CharField(max_length=12, choices=TYPES, default=JOB)
    skills = models.CharField(max_length=300, blank=True, help_text="Comma separated")
    salary = models.CharField(max_length=80, blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def skill_set(self):
        return {s.strip().lower() for s in self.skills.split(",") if s.strip()}

    def __str__(self):
        return f"{self.title} @ {self.company.name}"


class Application(models.Model):
    STATUS = [("applied", "Applied"), ("reviewing", "Reviewing"), ("shortlisted", "Shortlisted"),
              ("rejected", "Rejected"), ("hired", "Hired")]

    job = models.ForeignKey(Job, on_delete=models.CASCADE, related_name="applications")
    applicant = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="applications")
    cover_letter = models.TextField(blank=True)
    resume_file = models.FileField(upload_to="applications/", blank=True)
    status = models.CharField(max_length=12, choices=STATUS, default="applied")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("job", "applicant")
        ordering = ["-created_at"]


class Interview(models.Model):
    application = models.ForeignKey(Application, on_delete=models.CASCADE, related_name="interviews")
    scheduled_at = models.DateTimeField()
    mode = models.CharField(max_length=10, choices=[("online", "Online"), ("onsite", "On-site")], default="online")
    link = models.CharField(max_length=300, blank=True, help_text="Meeting link or address")
    notes = models.CharField(max_length=300, blank=True)

    class Meta:
        ordering = ["scheduled_at"]
