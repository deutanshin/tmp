from django.db import models


class Teacher(models.Model):
    id = models.CharField(primary_key=True, max_length=64)
    name = models.CharField(max_length=64)
    phone = models.CharField(max_length=32)
    is_ontact = models.BooleanField(default=False)

    class Meta:
        db_table = "teacher"

    def __str__(self) -> str:
        return f"{self.id} ({self.name})"


class Student(models.Model):
    id = models.CharField(primary_key=True, max_length=64)
    name = models.CharField(max_length=64)
    phone = models.CharField(max_length=32)

    class Meta:
        db_table = "student"

    def __str__(self) -> str:
        return f"{self.id} ({self.name})"


class Lesson(models.Model):
    student = models.ForeignKey(
        Student,
        on_delete=models.CASCADE,
        related_name="lessons",
        db_column="student_id",
    )
    main_teacher = models.ForeignKey(
        Teacher,
        on_delete=models.CASCADE,
        related_name="lessons",
        db_column="main_teacher_id",
    )

    class Meta:
        db_table = "lesson"

    def __str__(self) -> str:
        return f"Lesson #{self.pk}: {self.student_id} / {self.main_teacher_id}"


class Report(models.Model):
    lesson = models.ForeignKey(
        Lesson,
        on_delete=models.CASCADE,
        related_name="reports",
        db_column="lesson_id",
    )
    teacher = models.ForeignKey(
        Teacher,
        on_delete=models.CASCADE,
        related_name="reports",
        db_column="teacher_id",
    )
    lesson_type = models.CharField(max_length=64)
    started_at = models.DateTimeField()
    ended_at = models.DateTimeField()
    report_content = models.TextField(blank=True)
    homework_content = models.TextField(blank=True)

    class Meta:
        db_table = "report"

    def __str__(self) -> str:
        return f"Report #{self.pk} for Lesson {self.lesson_id}"
