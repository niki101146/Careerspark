from rest_framework import generics, permissions
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.parsers import MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import User
from .serializers import CompanySerializer, RegisterSerializer, UserSerializer
from .validators import check_resume


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]


class MeView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer

    def get_object(self):
        return self.request.user


class ProfileResumeView(APIView):
    """Upload (POST) or remove (DELETE) the resume saved on the user's profile."""
    parser_classes = [MultiPartParser]

    def post(self, request):
        f = request.FILES.get("resume")
        if not f:
            raise ValidationError("Choose a file to upload.")
        check_resume(f)
        user = request.user
        if user.profile_resume:
            user.profile_resume.delete(save=False)
        user.profile_resume.save(f.name, f, save=True)
        return Response(UserSerializer(user, context={"request": request}).data)

    def delete(self, request):
        user = request.user
        if user.profile_resume:
            user.profile_resume.delete(save=True)
        return Response(UserSerializer(user, context={"request": request}).data)


class CompanyView(generics.RetrieveUpdateAPIView):
    serializer_class = CompanySerializer

    def get_object(self):
        if self.request.user.role != "company":
            raise PermissionDenied("Companies only.")
        return self.request.user.company
