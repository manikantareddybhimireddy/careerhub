# CareerHub – Smart Campus Placement & Internship Management Platform

Developed a scalable, role-based SaaS campus placement and internship tracking system. The application features a modular FastAPI backend with an SQLite database (via SQLAlchemy) supporting JWT-based Role-Based Access Control (RBAC), and a premium Vite React + TypeScript + Tailwind CSS frontend dashboard.

---

## 🏗️ Architecture

CareerHub utilizes a classic client-server split architecture designed for high availability and easy switchability:

```mermaid
graph TD
    Client[React + TS SPA Client]
    Server[FastAPI REST Backend]
    Database[(Supabase PostgreSQL)]
    Security[JWT / RBAC Middleware]
    
    Client -- HTTP / REST API --> Server
    Server -- ORM / SQLAlchemy --> Database
    Server -. Auth Filters .-> Security
```

* **Frontend**: Responsive Single Page Application (SPA) utilizing Vite, React Router DOM for route protections, and Recharts for dynamic visual representations.
* **Backend**: FastAPI endpoints structured around separate modules (Auth, Students, Companies, Jobs, Applications, Logs). Includes CORS setup and database session managers.
* **Database**: Cloud Supabase PostgreSQL instance. Uses declarative SQLAlchemy models with foreign key constraints, managed via Alembic migrations.

---

## 🗄️ Database ER Diagram

The schema maps relational tables with constraints:

```mermaid
erDiagram
    USERS {
        int id PK
        string email
        string hashed_password
        int role_id FK
        string name
        boolean is_verified
    }
    ROLES {
        int id PK
        string name
    }
    DEPARTMENTS {
        int id PK
        string name
        string code
    }
    STUDENTS {
        int user_id PK, FK
        float cgpa
        int department_id FK
        string roll_number
        int graduation_year
        string status
    }
    COMPANIES {
        int id PK
        string name
        string industry
        string website
        string reg_number
        string official_email
        string status
    }
    JOBS {
        int id PK
        int drive_id FK
        string title
        float package_lpa
        float eligibility_cgpa
        string status
    }
    APPLICATIONS {
        int id PK
        int student_id FK
        int job_id FK
        int resume_id FK
        string status
    }
    WEEKLY_LOGS {
        int id PK
        int internship_id FK
        int week_number
        string tasks_done
        float hours_worked
        string status
    }

    USERS ||--|| ROLES : has
    USERS ||--o| STUDENTS : has
    STUDENTS ||--|| DEPARTMENTS : belongs_to
    COMPANIES ||--o{ JOBS : posts
    STUDENTS ||--o{ APPLICATIONS : submits
    JOBS ||--o{ APPLICATIONS : receives
    APPLICATIONS ||--o| WEEKLY_LOGS : logs
```

---

## 📂 Folder Structure

```text
careerhub/
├── frontend/
│   ├── src/
│   │   ├── components/  # reusable UI components
│   │   ├── pages/       # Landing, Login, Register, Dashboards (Student, Recruiter, TPO, Faculty)
│   │   ├── layouts/     # Protected Dashboard layout wrappers
│   │   ├── context/     # AuthContext (tokens, roles management)
│   │   ├── services/    # api service client (real backend fetch wrapper)
│   │   ├── routes/      # ProtectedRoute middleware guards & AppRoutes nested paths mapping
│   │   └── assets/      # Tailwind configurations, custom styling stylesheets
├── backend/
│   ├── app/
│   │   ├── api/         # endpoints grouped by category (auth, students, jobs, applications)
│   │   ├── core/        # configuration settings, JWT utilities, bcrypt security wrappers
│   │   ├── models/      # SQLAlchemy relational models
│   │   ├── schemas/     # Pydantic verification schemas
│   │   └── main.py      # application initialization
│   ├── tests/           # backend end-to-end flow unit tests
│   ├── requirements.txt # python dependencies manifest
│   └── seed.py          # default developer testing database seeder
└── README.md            # system documentation
```

---

## 🛠️ Supabase PostgreSQL Setup & Installation

### Prerequisites
* Python 3.11+
* Node.js v18+ & NPM
* A free Supabase Project (retrieve URI from settings)

### 1. Configure Environment Variables
Create a `.env` file inside the `backend/` directory:
```bash
# C:\Users\manik\.gemini\antigravity\scratch\careerhub\backend\.env
DATABASE_URL=postgresql://postgres.[YOUR-PROJECT-REF]:[YOUR-PASSWORD]@aws-1-[REGION].pooler.supabase.com:6543/postgres
SECRET_KEY=super_secret_jwt_key_careerhub_2026_dev_only
```

### 2. Run the Backend FastAPI Server
```bash
# Navigate to backend
cd backend

# Create virtual environment
py -3.11 -m venv .venv

# Activate virtual environment
.venv\Scripts\activate

# Install dependencies from manifest
pip install -r requirements.txt

# Run Alembic migrations to build the tables on Supabase
alembic upgrade head

# Run the seeding script to populate the Supabase database with testing profiles
python seed.py

# Launch the FastAPI Uvicorn reload server
python -m uvicorn app.main:app --reload --port 8000
```
The backend API documentation will be available at [http://localhost:8000/docs](http://localhost:8000/docs).

### 3. Run the Frontend React Application
```bash
# Open a new terminal and navigate to frontend
cd frontend

# Install Node modules
npm install

# Run the development server
npm run dev
```
The application will launch on [http://localhost:5173](http://localhost:5173).

---

## 🔄 Database Migrations (Alembic)
To make database changes without losing existing user data:
1. Modify your SQLAlchemy models inside `backend/app/models/models.py`.
2. Generate a new migration revision file:
   ```bash
   alembic revision --autogenerate -m "Describe your schema change"
   ```
3. Apply the migration to the active Supabase PostgreSQL database:
   ```bash
   alembic upgrade head
   ```

---

## 🔑 Pre-Configured Test Credentials

For evaluation, use the quick-login buttons on the login page or enter:

| Email | Password | Role | Description |
|---|---|---|---|
| `tpo@college.edu` | `password123` | **TPO** | Approve recruiters, create drives & jobs, see overall analytics, check audit logs |
| `student_a@college.edu` | `password123` | **Student A** | High GPA (9.1), SDE resume uploaded, check readiness index, apply to jobs |
| `student_b@college.edu` | `password123` | **Student B** | Lower GPA (7.2), ineligible for premium SDE listings, eligible for Systems roles |
| `recruiter@techcorp.com` | `password123` | **Recruiter** | Approved company recruiter, Kanban drag pipeline, schedule interviews |
| `faculty@college.edu` | `password123` | **Faculty Mentor** | Review weekly logs, assign grades, submit mid-term feedback |
| `23951a0551@iare.ac.in` | `password123` | **Student Owner**| Newly created testing Student account |

---

## 🎯 Version 2.0 Roadmap
* **AI Career Assistant**: Advanced resume parser and cover letter generator matching skills index to jobs description.
* **Assessment Engine**: Online coding tests compiler and SQL execution logs manager.
* **Notification Queue**: Cellular SMS / WhatsApp message queues integrations.
