from rest_framework import serializers
from .models import Application, Interview, Job


class JobSerializer(serializers.ModelSerializer):
    company_name = serializers.CharField(source="company.name", read_only=True)
    has_applied = serializers.SerializerMethodField()
    match = serializers.SerializerMethodField()

    class Meta:
        model = Job
        fields = ["id", "title", "description", "location", "job_type", "skills", "salary",
                  "is_active", "created_at", "company_name", "has_applied", "match"]
        read_only_fields = ["id", "created_at"]

    def get_has_applied(self, obj):
        req = self.context.get("request")
        if not req or req.user.role != "seeker":
            return False
        return obj.applications.filter(applicant=req.user).exists()

    def get_match(self, obj):
        return getattr(obj, "match", None)


class InterviewSerializer(serializers.ModelSerializer):
    candidate = serializers.CharField(source="application.applicant.get_full_name", read_only=True)
    job_title = serializers.CharField(source="application.job.title", read_only=True)
    company_name = serializers.CharField(source="application.job.company.name", read_only=True)

    class Meta:
        model = Interview
        fields = ["id", "application", "scheduled_at", "mode", "link", "notes",
                  "candidate", "job_title", "company_name"]


class ApplicationSerializer(serializers.ModelSerializer):
    job_title = serializers.CharField(source="job.title", read_only=True)
    company_name = serializers.CharField(source="job.company.name", read_only=True)
    applicant_name = serializers.SerializerMethodField()
    applicant_email = serializers.CharField(source="applicant.email", read_only=True)
    applicant_skills = serializers.CharField(source="applicant.skills", read_only=True)
    applicant_headline = serializers.CharField(source="applicant.headline", read_only=True)
    applicant_location = serializers.CharField(source="applicant.location", read_only=True)
    applicant_linkedin = serializers.CharField(source="applicant.linkedin", read_only=True)
    resume_url = serializers.SerializerMethodField()
    interviews = InterviewSerializer(many=True, read_only=True)

    class Meta:
        model = Application
        fields = ["id", "job", "job_title", "company_name", "applicant_name", "applicant_email",
                  "applicant_skills", "applicant_headline", "applicant_location", "applicant_linkedin",
                  "cover_letter", "resume_file", "resume_url", "status", "created_at", "interviews"]
        read_only_fields = ["id", "created_at", "status"]
        extra_kwargs = {"resume_file": {"write_only": True, "required": False}}

    def get_resume_url(self, obj):
        if not obj.resume_file:
            return None
        req = self.context.get("request")
        return req.build_absolute_uri(obj.resume_file.url) if req else obj.resume_file.url

    def get_applicant_name(self, obj):
        return obj.applicant.get_full_name() or obj.applicant.username
