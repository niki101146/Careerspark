from rest_framework import serializers, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Attempt, Question, Test


class QuestionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Question
        fields = ["id", "text", "option_a", "option_b", "option_c", "option_d"]  # never expose `correct`


class TestSerializer(serializers.ModelSerializer):
    question_count = serializers.IntegerField(source="questions.count", read_only=True)
    best_score = serializers.SerializerMethodField()

    class Meta:
        model = Test
        fields = ["id", "title", "category", "difficulty", "duration_minutes", "question_count", "best_score"]

    def get_best_score(self, obj):
        req = self.context.get("request")
        a = Attempt.objects.filter(user=req.user, test=obj).order_by("-score").first()
        return f"{a.score}/{a.total}" if a else None


class TestDetailSerializer(TestSerializer):
    questions = QuestionSerializer(many=True, read_only=True)

    class Meta(TestSerializer.Meta):
        fields = TestSerializer.Meta.fields + ["questions"]


class AttemptSerializer(serializers.ModelSerializer):
    test_title = serializers.CharField(source="test.title", read_only=True)

    class Meta:
        model = Attempt
        fields = ["id", "test_title", "score", "total", "created_at"]


class TestViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Test.objects.prefetch_related("questions")

    def get_serializer_class(self):
        return TestDetailSerializer if self.action == "retrieve" else TestSerializer

    @action(detail=True, methods=["post"])
    def submit(self, request, pk=None):
        test = self.get_object()
        answers = request.data.get("answers", {})
        score, review = 0, []
        for q in test.questions.all():
            chosen = answers.get(str(q.id))
            ok = chosen == q.correct
            score += ok
            review.append({"id": q.id, "correct": q.correct, "chosen": chosen, "is_correct": ok})
        total = test.questions.count()
        Attempt.objects.create(user=request.user, test=test, score=score, total=total)
        return Response({"score": score, "total": total, "review": review})

    @action(detail=False)
    def attempts(self, request):
        qs = Attempt.objects.filter(user=request.user).select_related("test")[:10]
        return Response(AttemptSerializer(qs, many=True).data)
