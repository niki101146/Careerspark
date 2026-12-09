from rest_framework import serializers
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import Resume


class ResumeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Resume
        fields = ["template", "full_name", "headline", "summary", "email", "phone", "location", "linkedin",
                  "website", "photo", "skills", "skill_levels", "languages", "interests", "certifications",
                  "education", "experience", "projects", "updated_at"]
        read_only_fields = ["updated_at"]


class ResumeView(APIView):
    def get(self, request):
        resume, _ = Resume.objects.get_or_create(user=request.user)
        return Response(ResumeSerializer(resume).data)

    def put(self, request):
        resume, _ = Resume.objects.get_or_create(user=request.user)
        ser = ResumeSerializer(resume, data=request.data, partial=True)
        ser.is_valid(raise_exception=True)
        ser.save()
        return Response(ser.data)

