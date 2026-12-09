from django.contrib import admin
from .models import Attempt, Question, Test


class QuestionInline(admin.TabularInline):
    model = Question
    extra = 1


@admin.register(Test)
class TestAdmin(admin.ModelAdmin):
    inlines = [QuestionInline]


admin.site.register(Attempt)
