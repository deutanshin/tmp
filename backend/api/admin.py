from django.contrib import admin

from .models import Lesson, Report, Student, Teacher


@admin.register(Teacher)
class TeacherAdmin(admin.ModelAdmin):
    list_display = ("id", "name", "phone", "is_ontact")
    search_fields = ("id", "name", "phone")


@admin.register(Student)
class StudentAdmin(admin.ModelAdmin):
    list_display = ("id", "name", "phone")
    search_fields = ("id", "name", "phone")


@admin.register(Lesson)
class LessonAdmin(admin.ModelAdmin):
    list_display = ("id", "student", "main_teacher")
    search_fields = ("student__id", "main_teacher__id")


@admin.register(Report)
class ReportAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "lesson",
        "teacher",
        "lesson_type",
        "started_at",
        "ended_at",
    )
    list_filter = ("lesson_type",)
    search_fields = ("lesson__id", "teacher__id")
