from django.db import connection
from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import Lesson, Student, Teacher
from .serializers import (
    LessonListSerializer,
    LessonSerializer,
    ReportSerializer,
    StudentSerializer,
    TeacherSerializer,
)


@api_view(["GET"])
def health(_request):
    db_ok = False
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
            db_ok = cursor.fetchone() == (1,)
    except Exception:
        db_ok = False

    return Response({"status": "ok", "database": db_ok})


@api_view(["POST"])
def signup(request):
    role = request.data.get("role")

    if role == "teacher":
        serializer_cls = TeacherSerializer
        model_cls = Teacher
    elif role == "student":
        serializer_cls = StudentSerializer
        model_cls = Student
    else:
        return Response(
            {"role": ["role must be 'teacher' or 'student'."]},
            status=status.HTTP_400_BAD_REQUEST,
        )

    payload = {k: v for k, v in request.data.items() if k != "role"}

    user_id = payload.get("id")
    if user_id and model_cls.objects.filter(pk=user_id).exists():
        return Response(
            {"id": ["This id is already taken."]},
            status=status.HTTP_409_CONFLICT,
        )

    serializer = serializer_cls(data=payload)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(
        {"role": role, **serializer.data},
        status=status.HTTP_201_CREATED,
    )


@api_view(["POST"])
def login(request):
    role = request.data.get("role")
    user_id = request.data.get("id")

    if role == "teacher":
        model_cls, serializer_cls = Teacher, TeacherSerializer
    elif role == "student":
        model_cls, serializer_cls = Student, StudentSerializer
    else:
        return Response(
            {"role": ["role must be 'teacher' or 'student'."]},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if not user_id:
        return Response(
            {"id": ["id is required."]},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        instance = model_cls.objects.get(pk=user_id)
    except model_cls.DoesNotExist:
        return Response(
            {"detail": "No matching account."},
            status=status.HTTP_404_NOT_FOUND,
        )

    return Response({"role": role, **serializer_cls(instance).data})


@api_view(["GET"])
def student_list(request):
    qs = Student.objects.all().order_by("id")
    q = request.query_params.get("q", "").strip()
    if q:
        qs = qs.filter(id__icontains=q) | qs.filter(name__icontains=q)
    return Response(StudentSerializer(qs[:50], many=True).data)


@api_view(["GET", "POST"])
def lessons(request):
    if request.method == "POST":
        serializer = LessonSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    qs = Lesson.objects.select_related("student", "main_teacher").order_by("id")
    teacher_id = request.query_params.get("teacher_id")
    student_id = request.query_params.get("student_id")
    if teacher_id:
        qs = qs.filter(main_teacher_id=teacher_id)
    if student_id:
        qs = qs.filter(student_id=student_id)
    return Response(LessonListSerializer(qs, many=True).data)


@api_view(["POST"])
def report_create(request):
    serializer = ReportSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(serializer.data, status=status.HTTP_201_CREATED)
