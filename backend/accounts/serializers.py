import os

from rest_framework import serializers
from .models import Company, User


class UserSerializer(serializers.ModelSerializer):
    company_name = serializers.CharField(source="company.name", read_only=True, default=None)
    resume_url = serializers.SerializerMethodField()
    resume_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ["id", "username", "email", "first_name", "last_name", "role",
                  "phone", "skills", "education", "company_name",
                  "headline", "location", "about", "experience_level", "job_preference",
                  "expected_salary", "languages", "linkedin", "github", "portfolio",
                  "resume_url", "resume_name"]
        read_only_fields = ["id", "username", "role"]

    def get_resume_url(self, obj):
        if not obj.profile_resume:
            return None
        req = self.context.get("request")
        return req.build_absolute_uri(obj.profile_resume.url) if req else obj.profile_resume.url

    def get_resume_name(self, obj):
        return os.path.basename(obj.profile_resume.name) if obj.profile_resume else None


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)
    company_name = serializers.CharField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = User
        fields = ["username", "email", "password", "first_name", "role", "company_name"]

    def create(self, validated):
        company_name = validated.pop("company_name", "")
        password = validated.pop("password")
        user = User(**validated)
        user.set_password(password)
        user.save()
        if user.role == User.COMPANY:
            Company.objects.create(user=user, name=company_name or user.username)
        return user


class CompanySerializer(serializers.ModelSerializer):
    class Meta:
        model = Company
        fields = ["name", "industry", "size", "website", "location", "description"]
