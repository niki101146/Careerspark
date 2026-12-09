from django.urls import include, path
from rest_framework.routers import DefaultRouter
from .views import ApplicationViewSet, DashboardView, InterviewViewSet, JobViewSet

router = DefaultRouter()
router.register("jobs", JobViewSet, basename="job")
router.register("applications", ApplicationViewSet, basename="application")
router.register("interviews", InterviewViewSet, basename="interview")

urlpatterns = [
    path("dashboard/", DashboardView.as_view()),
    path("", include(router.urls)),
]
