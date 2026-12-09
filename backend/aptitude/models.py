from django.conf import settings
from django.db import models


class Test(models.Model):
    title = models.CharField(max_length=120)
    category = models.CharField(max_length=60, default="General")
    duration_minutes = models.PositiveIntegerField(default=10)
    difficulty = models.CharField(max_length=10, default="Easy")  # Easy / Medium / Hard

    def __str__(self):
        return self.title


class Question(models.Model):
    test = models.ForeignKey(Test, on_delete=models.CASCADE, related_name="questions")
    text = models.CharField(max_length=300)
    option_a = models.CharField(max_length=150)
    option_b = models.CharField(max_length=150)
    option_c = models.CharField(max_length=150)
    option_d = models.CharField(max_length=150)
    correct = models.CharField(max_length=1, choices=[(c, c.upper()) for c in "abcd"])


class Attempt(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="attempts")
    test = models.ForeignKey(Test, on_delete=models.CASCADE)
    score = models.PositiveIntegerField()
    total = models.PositiveIntegerField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
