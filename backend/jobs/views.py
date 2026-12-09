from datetime import timedelta

from django.db.models import Count, Q
from django.db.models.functions import TruncMonth
from django.utils import timezone
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.validators import check_resume
from .models import Application, Interview, Job
from .serializers import ApplicationSerializer, InterviewSerializer, JobSerializer


class IsCompanyOrReadOnly(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return request.user.is_authenticated
        return request.user.is_authenticated and request.user.role == "company"

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return obj.company.user_id == request.user.id


class JobViewSet(viewsets.ModelViewSet):
    serializer_class = JobSerializer
    permission_classes = [IsCompanyOrReadOnly]

    def get_queryset(self):
        qs = Job.objects.select_related("company")
        if self.action == "list":
            qs = qs.filter(is_active=True)
            p = self.request.query_params
            if p.get("search"):
                s = p["search"]
                qs = qs.filter(Q(title__icontains=s) | Q(skills__icontains=s) | Q(company__name__icontains=s))
            if p.get("type"):
                qs = qs.filter(job_type=p["type"])
            if p.get("location"):
                qs = qs.filter(location__icontains=p["location"])
        return qs

    def perform_create(self, serializer):
        serializer.save(company=self.request.user.company)

    @action(detail=False)
    def mine(self, request):
        if request.user.role != "company":
            raise PermissionDenied("Companies only.")
        jobs = Job.objects.filter(company__user=request.user).select_related("company")
        return Response(self.get_serializer(jobs, many=True).data)

    @action(detail=False)
    def recommended(self, request):
        """Rank open jobs by overlap between the user's skills (profile + resume) and job skills."""
        user = request.user
        skills = set(user.skill_set())
        resume = getattr(user, "resume", None)
        if resume:
            skills |= {s.strip().lower() for s in resume.skills.split(",") if s.strip()}
        applied = Application.objects.filter(applicant=user).values_list("job_id", flat=True)
        jobs = list(Job.objects.filter(is_active=True).exclude(id__in=applied).select_related("company"))
        for j in jobs:
            js = j.skill_set()
            j.match = round(100 * len(js & skills) / len(js)) if js else 0
        jobs.sort(key=lambda j: j.match, reverse=True)
        return Response(self.get_serializer(jobs[:12], many=True).data)


class ApplicationViewSet(viewsets.ModelViewSet):
    serializer_class = ApplicationSerializer
    http_method_names = ["get", "post", "patch", "head", "options"]

    def get_queryset(self):
        u = self.request.user
        qs = Application.objects.select_related("job__company", "applicant").prefetch_related("interviews")
        if u.role == "company":
            return qs.filter(job__company__user=u)
        return qs.filter(applicant=u)

    def perform_create(self, serializer):
        u = self.request.user
        if u.role != "seeker":
            raise PermissionDenied("Only job seekers can apply.")
        if Application.objects.filter(job=serializer.validated_data["job"], applicant=u).exists():
            raise ValidationError("You have already applied to this job.")
        uploaded = serializer.validated_data.get("resume_file")
        use_saved = str(self.request.data.get("use_profile_resume", "")).lower() in ("1", "true", "yes", "on")
        extra = {}
        if uploaded:
            check_resume(uploaded)
        elif use_saved and u.profile_resume:
            extra["resume_file"] = u.profile_resume.name
        else:
            raise ValidationError("Please upload your resume to apply.")
        serializer.save(applicant=u, **extra)

    def partial_update(self, request, *args, **kwargs):
        if request.user.role != "company":
            raise PermissionDenied("Only the company can change the status.")
        app = self.get_object()
        new = request.data.get("status")
        if new not in dict(Application.STATUS):
            raise ValidationError("Invalid status.")
        app.status = new
        app.save(update_fields=["status"])
        return Response(self.get_serializer(app).data)


class InterviewViewSet(viewsets.ModelViewSet):
    serializer_class = InterviewSerializer
    http_method_names = ["get", "post", "delete", "head", "options"]

    def get_queryset(self):
        u = self.request.user
        qs = Interview.objects.select_related("application__applicant", "application__job__company")
        if u.role == "company":
            return qs.filter(application__job__company__user=u)
        return qs.filter(application__applicant=u)

    def perform_create(self, serializer):
        u = self.request.user
        app = serializer.validated_data["application"]
        if u.role != "company" or app.job.company.user_id != u.id:
            raise PermissionDenied("You can only schedule interviews for your own applicants.")
        serializer.save()
        if app.status in ("applied", "reviewing"):
            app.status = "shortlisted"
            app.save(update_fields=["status"])

    def perform_destroy(self, instance):
        if self.request.user.role != "company":
            raise PermissionDenied("Companies only.")
        instance.delete()


class DashboardView(APIView):
    def get(self, request):
        u = request.user
        now = timezone.now()
        if u.role == "company":
            apps = Application.objects.filter(job__company__user=u)
            cards = [
                {"label": "Active job listings", "value": Job.objects.filter(company__user=u, is_active=True).count()},
                {"label": "Total applications", "value": apps.count()},
                {"label": "Shortlisted candidates", "value": apps.filter(status="shortlisted").count()},
            ]
            interviews = Interview.objects.filter(application__job__company__user=u, scheduled_at__gte=now)
        else:
            apps = Application.objects.filter(applicant=u)
            cards = [
                {"label": "Open positions", "value": Job.objects.filter(is_active=True).count()},
                {"label": "My applications", "value": apps.count()},
                {"label": "Shortlisted", "value": apps.filter(status="shortlisted").count()},
            ]
            interviews = Interview.objects.filter(application__applicant=u, scheduled_at__gte=now)

        since = now - timedelta(days=180)
        trend = (apps.filter(created_at__gte=since).annotate(m=TruncMonth("created_at"))
                 .values("m").annotate(c=Count("id")).order_by("m"))
        funnel = {s: apps.filter(status=s).count() for s, _ in Application.STATUS}
        return Response({
            "cards": cards,
            "trend": [{"month": t["m"].strftime("%b"), "count": t["c"]} for t in trend],
            "funnel": funnel,
            "interviews": InterviewSerializer(interviews[:5], many=True).data,
            "recent": ApplicationSerializer(apps[:6], many=True).data,
        })
