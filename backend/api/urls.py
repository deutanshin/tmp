from django.urls import path

from . import views

urlpatterns = [
    path("health/", views.health, name="health"),
    path("signup/", views.signup, name="signup"),
    path("login/", views.login, name="login"),
    path("students/", views.student_list, name="student-list"),
    path("lessons/", views.lessons, name="lessons"),
    path("reports/", views.report_create, name="reports"),
]
