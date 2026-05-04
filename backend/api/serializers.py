from rest_framework import serializers

from .models import Lesson, Report, Student, Teacher


class TeacherSerializer(serializers.ModelSerializer):
    class Meta:
        model = Teacher
        fields = ["id", "name", "phone", "is_ontact"]


class StudentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Student
        fields = ["id", "name", "phone"]


class LessonSerializer(serializers.ModelSerializer):
    student_id = serializers.PrimaryKeyRelatedField(
        source="student",
        queryset=Student.objects.all(),
    )
    main_teacher_id = serializers.PrimaryKeyRelatedField(
        source="main_teacher",
        queryset=Teacher.objects.all(),
    )

    class Meta:
        model = Lesson
        fields = ["id", "student_id", "main_teacher_id"]


class LessonListSerializer(LessonSerializer):
    student_name = serializers.CharField(source="student.name", read_only=True)

    class Meta(LessonSerializer.Meta):
        fields = LessonSerializer.Meta.fields + ["student_name"]


class ReportSerializer(serializers.ModelSerializer):
    lesson_id = serializers.PrimaryKeyRelatedField(
        source="lesson",
        queryset=Lesson.objects.all(),
    )
    teacher_id = serializers.PrimaryKeyRelatedField(
        source="teacher",
        queryset=Teacher.objects.all(),
    )

    class Meta:
        model = Report
        fields = [
            "id",
            "lesson_id",
            "teacher_id",
            "lesson_type",
            "started_at",
            "ended_at",
            "report_content",
            "homework_content",
        ]
