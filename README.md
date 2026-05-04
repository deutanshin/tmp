# 웹 프로젝트 (Django + Next.js + MariaDB)

선생님 / 학생 회원가입 → 로그인 → 수업 생성 → 보고서 작성까지 다루는
최소 기능 스캐폴드. 모노레포 구조입니다.

- `backend/` — Django 5.1 + Django REST Framework
- `frontend/` — Next.js 16 (TypeScript, Tailwind 4, App Router, Turbopack)
- DB — **MariaDB 12.2** (MySQL 와이어 호환). Docker 대신 네이티브 설치를 사용합니다.
- `docker-compose.yml` — Docker로 띄우고 싶을 때 쓰는 옵션 (기본 흐름은 아님)

## 포트

| 서비스   | 포트     | URL                       |
| -------- | -------- | ------------------------- |
| MariaDB  | `3306`   | (내부)                    |
| Django   | `17778`  | http://localhost:17778    |
| Next.js  | `17779`  | http://localhost:17779    |

`17778 / 17779`는 충돌 회피용으로 의도적으로 잡은 임의 번호입니다. MariaDB는 기본 포트 3306을 그대로 사용합니다.

## 디렉토리

```
.
├── backend/
│   ├── config/                 # Django settings, urls, wsgi
│   │   └── settings.py         # .env에서 DB/CORS 로드, PyMySQL 패치
│   ├── api/                    # 도메인 앱
│   │   ├── models.py           # Teacher / Student / Lesson / Report
│   │   ├── serializers.py
│   │   ├── views.py            # health, signup, login, students, lessons, reports
│   │   ├── urls.py
│   │   └── migrations/
│   ├── manage.py
│   └── requirements.txt
├── frontend/
│   ├── app/
│   │   ├── page.tsx            # 로그인 + 역할별 메인 (선생님은 수업 목록)
│   │   ├── signup/page.tsx     # 회원가입 (학생/선생님 토글)
│   │   └── lessons/
│   │       ├── new/page.tsx                     # 수업 만들기
│   │       └── [id]/report/new/page.tsx         # 보고서 작성
│   └── lib/
│       ├── api.ts              # 백엔드 호출 헬퍼
│       └── auth.ts             # localStorage 기반 currentUser
├── docker-compose.yml          # MariaDB 대신 Docker MySQL을 쓰고 싶을 때
├── .env / .env.example         # DB / Django 설정
└── .gitignore
```

## 데이터 모델

### `Teacher`
| 필드 | 타입 | 비고 |
|------|------|------|
| `id` | CharField (PK) | 사용자가 입력하는 로그인용 ID |
| `name` | CharField | |
| `phone` | CharField | |
| `is_ontact` | BooleanField | 비대면 가능 여부 |

### `Student`
| 필드 | 타입 | 비고 |
|------|------|------|
| `id` | CharField (PK) | 사용자가 입력하는 로그인용 ID |
| `name` | CharField | |
| `phone` | CharField | |

### `Lesson`
| 필드 | 타입 | 비고 |
|------|------|------|
| `id` | BigAutoField (PK) | 자동 |
| `student_id` | FK → Student | 컬럼명 그대로 노출 |
| `main_teacher_id` | FK → Teacher | 작성자(자기 자신) |

### `Report`
| 필드 | 타입 | 비고 |
|------|------|------|
| `id` | BigAutoField (PK) | 자동 |
| `lesson_id` | FK → Lesson | |
| `teacher_id` | FK → Teacher | 보고서 작성 선생님 |
| `lesson_type` | CharField | 자유 입력 (대면/비대면 등) |
| `started_at` | DateTimeField | |
| `ended_at` | DateTimeField | |
| `report_content` | TextField | 수업 내용 |
| `homework_content` | TextField | 과제 |

## API

베이스: `http://localhost:17778/api`

| 메서드 | 경로 | 설명 |
|--------|------|------|
| `GET`  | `/health/` | DB 연결 상태 포함 헬스체크 |
| `POST` | `/signup/` | `{role, id, name, phone[, is_ontact]}` — 중복 시 `409` |
| `POST` | `/login/` | `{role, id}` — 존재 확인용 (비밀번호 없음) |
| `GET`  | `/students/?q=` | 학생 검색 (id/이름 부분 일치, 50건) |
| `GET`  | `/lessons/?teacher_id=` | 선생님별 수업 목록 (학생 이름 포함) |
| `POST` | `/lessons/` | `{student_id, main_teacher_id}` |
| `POST` | `/reports/` | `{lesson_id, teacher_id, lesson_type, started_at, ended_at, report_content, homework_content}` |

## 사용자 흐름

1. `/signup` 에서 선생님(`T001`)·학생(`S001`) 각각 가입
2. `/` 에서 역할 + 아이디로 로그인 (localStorage에 저장)
3. 선생님 메인 화면: **수업 만들기** 버튼 + **내 수업** 목록
4. *수업 만들기* → 학생 검색 → 선택 → 생성
5. 메인 목록의 각 수업 옆 **보고서 작성** 버튼 → 보고서 폼 작성 → 저장

## 1. MariaDB 설치 (최초 1회)

`winget`으로 silent 설치합니다.

```powershell
winget install MariaDB.Server --silent --accept-package-agreements --accept-source-agreements
```

설치 위치: `C:\Program Files\MariaDB 12.2`. 데이터 디렉토리는 자동 초기화됩니다.

> winget silent 설치는 Windows 서비스를 등록하지 않습니다. 아래 두 가지 중 하나를 고르세요.

### A. 매번 백그라운드 프로세스로 띄우기 (권한 불필요)

```powershell
Start-Process "C:\Program Files\MariaDB 12.2\bin\mariadbd.exe" -ArgumentList "--console"
```

재부팅하면 꺼집니다.

### B. Windows 서비스로 영구 등록 (관리자 PowerShell 필요)

```powershell
& "C:\Program Files\MariaDB 12.2\bin\mariadbd.exe" --install MariaDB
Start-Service MariaDB
Set-Service MariaDB -StartupType Automatic
```

### DB / 사용자 만들기

처음 한 번만:

```powershell
$mysql = "C:\Program Files\MariaDB 12.2\bin\mysql.exe"
@'
CREATE DATABASE IF NOT EXISTS appdb CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'appuser'@'localhost' IDENTIFIED BY 'apppass';
CREATE USER IF NOT EXISTS 'appuser'@'127.0.0.1' IDENTIFIED BY 'apppass';
GRANT ALL PRIVILEGES ON appdb.* TO 'appuser'@'localhost';
GRANT ALL PRIVILEGES ON appdb.* TO 'appuser'@'127.0.0.1';
FLUSH PRIVILEGES;
'@ | & $mysql -u root --skip-password
```

`appuser` / `appdb` 정보는 `.env`에 적힌 값과 일치해야 합니다.

## 2. 백엔드 (Django)

```powershell
# 환경 파일 (최초 1회)
cp .env.example .env

cd backend
# venv 생성/활성화 (최초 1회)
python -m venv venv
./venv/Scripts/Activate.ps1     # PowerShell
# 또는 bash:  source ./venv/bin/activate

pip install -r requirements.txt
python manage.py migrate
python manage.py runserver 0.0.0.0:17778
```

확인: http://localhost:17778/api/health/ → `{"status":"ok","database":true}`

## 3. 프론트엔드 (Next.js)

새 터미널에서:

```powershell
cd frontend
npm install
npm run dev          # 17779 포트는 package.json 스크립트에 박혀 있음
```

확인: http://localhost:17779

## (옵션) Docker로 MySQL 띄우기

`docker-compose.yml`을 그대로 두긴 했지만, 기본 흐름에서는 사용하지 않습니다.
Docker Desktop이 정상 동작하는 환경이라면 MariaDB 대신 다음으로 대체할 수 있습니다.

```powershell
docker compose up -d db
```

이 경우 `.env`의 `MYSQL_PORT`를 `17777`로 (compose의 host 포트) 다시 바꾸세요.

## 트러블슈팅 메모

- **`mysqlclient`** 빌드 실패 → MSYS2 Python에서 GCC 헤더 충돌. **PyMySQL**로 대체했고
  `config/settings.py`에서 `pymysql.install_as_MySQLdb()`로 호환 처리.
- **`cryptography`** 도 같은 이유로 미설치. 그래서 인증 플러그인은 `mysql_native_password`만
  사용합니다 (`caching_sha2_password`는 RSA 교환에 cryptography 필요). MariaDB는 이게 기본.
- **CORS** 는 `.env`의 `CORS_ALLOWED_ORIGINS` 로 제어. 기본 `http://localhost:17779`.
- **시간대**: Django 설정 `TIME_ZONE = "Asia/Seoul"`. `datetime-local` 입력값은 KST로 해석됩니다.
- **3306 포트 충돌**: 다른 MySQL/MariaDB가 떠있는지 확인. 공존시키려면 my.ini의
  `port=`를 바꾸고 `.env`의 `MYSQL_PORT`도 같이 맞추세요.

## 자주 쓰는 명령

```powershell
# DB 콘솔
& "C:\Program Files\MariaDB 12.2\bin\mysql.exe" -u appuser -papppass appdb

# Django superuser (admin 화면 쓸 때)
cd backend
./venv/Scripts/Activate.ps1
python manage.py createsuperuser
# → http://localhost:17778/admin/

# 마이그레이션 새로 만들기
python manage.py makemigrations api
python manage.py migrate
```
