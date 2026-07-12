from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, Boolean, Text, Table
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database import Base

# Many-to-many link table for student skills
student_skills = Table(
    "student_skills",
    Base.metadata,
    Column("student_id", Integer, ForeignKey("students.user_id", ondelete="CASCADE"), primary_key=True),
    Column("skill_id", Integer, ForeignKey("skills.id", ondelete="CASCADE"), primary_key=True),
)

class Department(Base):
    __tablename__ = "departments"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, nullable=False)
    code = Column(String, unique=True, nullable=False)
    
    students = relationship("Student", back_populates="department")
    tpos = relationship("TPO", back_populates="department")
    faculty = relationship("Faculty", back_populates="department")

class Role(Base):
    __tablename__ = "roles"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, nullable=False)
    
    users = relationship("User", back_populates="role")

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    role_id = Column(Integer, ForeignKey("roles.id"), nullable=False)
    name = Column(String, nullable=False)
    is_verified = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    role = relationship("Role", back_populates="users")
    refresh_tokens = relationship("RefreshToken", back_populates="user", cascade="all, delete-orphan")
    student = relationship("Student", uselist=False, back_populates="user", cascade="all, delete-orphan")
    recruiter = relationship("Recruiter", uselist=False, back_populates="user", cascade="all, delete-orphan")
    tpo = relationship("TPO", uselist=False, back_populates="user", cascade="all, delete-orphan")
    faculty = relationship("Faculty", uselist=False, back_populates="user", cascade="all, delete-orphan")
    uploaded_files = relationship("File", back_populates="uploader")
    audit_logs = relationship("AuditLog", back_populates="user")
    activity_logs = relationship("ActivityLog", back_populates="user")
    notifications = relationship("Notification", back_populates="user", cascade="all, delete-orphan")

class RefreshToken(Base):
    __tablename__ = "refresh_tokens"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    token = Column(String, unique=True, index=True, nullable=False)
    expires_at = Column(DateTime, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="refresh_tokens")

class Student(Base):
    __tablename__ = "students"
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    cgpa = Column(Float, nullable=False)
    department_id = Column(Integer, ForeignKey("departments.id"), nullable=False)
    roll_number = Column(String, unique=True, index=True, nullable=False)
    graduation_year = Column(Integer, nullable=False)
    status = Column(String, default="unplaced") # active, placed, unplaced
    dsa_score = Column(Integer, default=0) # score from 0-100
    communication_score = Column(Integer, default=0) # score from 0-100
    projects_score = Column(Integer, default=0) # score from 0-100
    profile_photo = Column(String, nullable=True)
    branch = Column(String, nullable=True)
    year = Column(Integer, default=1)
    section = Column(String, nullable=True)
    phone_number = Column(String, nullable=True)
    dob = Column(String, nullable=True)
    gender = Column(String, nullable=True)
    address = Column(String, nullable=True)
    bio = Column(String, nullable=True)

    user = relationship("User", back_populates="student")
    department = relationship("Department", back_populates="students")
    skills = relationship("Skill", secondary=student_skills, back_populates="students")
    resumes = relationship("Resume", back_populates="student", cascade="all, delete-orphan")
    certificates = relationship("Certificate", back_populates="student", cascade="all, delete-orphan")
    saved_jobs = relationship("SavedJob", back_populates="student", cascade="all, delete-orphan")
    applications = relationship("Application", back_populates="student", cascade="all, delete-orphan")
    internships = relationship("Internship", back_populates="student")
    experience_posts = relationship("ExperiencePost", back_populates="student")

class Company(Base):
    __tablename__ = "companies"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, nullable=False)
    industry = Column(String, nullable=False)
    website = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    logo_url = Column(String, nullable=True)
    reg_number = Column(String, unique=True, nullable=False)
    official_email = Column(String, unique=True, nullable=False)
    status = Column(String, default="Pending") # Pending, Approved, Rejected
    created_at = Column(DateTime, default=datetime.utcnow)

    recruiters = relationship("Recruiter", back_populates="company")
    placement_drives = relationship("PlacementDrive", back_populates="company", cascade="all, delete-orphan")
    experience_posts = relationship("ExperiencePost", back_populates="company")

class Recruiter(Base):
    __tablename__ = "recruiters"
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    company_id = Column(Integer, ForeignKey("companies.id", ondelete="CASCADE"), index=True, nullable=False)
    designation = Column(String, nullable=False)

    user = relationship("User", back_populates="recruiter")
    company = relationship("Company", back_populates="recruiters")

class TPO(Base):
    __tablename__ = "tpos"
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    department_id = Column(Integer, ForeignKey("departments.id"), nullable=False)

    user = relationship("User", back_populates="tpo")
    department = relationship("Department", back_populates="tpos")
    announcements = relationship("Announcement", back_populates="tpo")

class Faculty(Base):
    __tablename__ = "faculty"
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    department_id = Column(Integer, ForeignKey("departments.id"), nullable=False)
    designation = Column(String, nullable=False)

    user = relationship("User", back_populates="faculty")
    department = relationship("Department", back_populates="faculty")
    internships = relationship("Internship", back_populates="mentor")

class Skill(Base):
    __tablename__ = "skills"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, nullable=False)

    students = relationship("Student", secondary=student_skills, back_populates="skills")

class File(Base):
    __tablename__ = "files"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    path = Column(String, nullable=False)
    type = Column(String, nullable=False)
    size_bytes = Column(Integer, nullable=False)
    uploaded_by_user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    uploader = relationship("User", back_populates="uploaded_files")
    resume = relationship("Resume", uselist=False, back_populates="file")
    certificate = relationship("Certificate", uselist=False, back_populates="file")
    weekly_log = relationship("WeeklyLog", uselist=False, back_populates="file")

class Resume(Base):
    __tablename__ = "resumes"
    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.user_id", ondelete="CASCADE"), nullable=False)
    file_id = Column(Integer, ForeignKey("files.id", ondelete="CASCADE"), nullable=False)
    title = Column(String, nullable=False)
    version = Column(Integer, default=1)
    is_primary = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    student = relationship("Student", back_populates="resumes")
    file = relationship("File", back_populates="resume")
    applications = relationship("Application", back_populates="resume")

class Certificate(Base):
    __tablename__ = "certificates"
    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.user_id", ondelete="CASCADE"), nullable=False)
    file_id = Column(Integer, ForeignKey("files.id", ondelete="CASCADE"), nullable=False)
    title = Column(String, nullable=False)
    issuer = Column(String, nullable=False)
    issue_date = Column(DateTime, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    student = relationship("Student", back_populates="certificates")
    file = relationship("File", back_populates="certificate")

class PlacementDrive(Base):
    __tablename__ = "placement_drives"
    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.id", ondelete="CASCADE"), nullable=False)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    registration_deadline = Column(DateTime, nullable=False)
    drive_date = Column(DateTime, nullable=False)
    venue = Column(String, nullable=False)
    status = Column(String, default="Upcoming") # Upcoming, Ongoing, Completed

    company = relationship("Company", back_populates="placement_drives")
    jobs = relationship("Job", back_populates="placement_drive", cascade="all, delete-orphan")

class Job(Base):
    __tablename__ = "jobs"
    id = Column(Integer, primary_key=True, index=True)
    drive_id = Column(Integer, ForeignKey("placement_drives.id", ondelete="CASCADE"), index=True, nullable=False)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    requirements = Column(Text, nullable=False)
    package_lpa = Column(Float, nullable=False)
    location = Column(String, nullable=False)
    job_type = Column(String, nullable=False) # internship, full-time
    eligibility_cgpa = Column(Float, default=0.0)
    status = Column(String, default="Active") # Active, Closed
    created_at = Column(DateTime, default=datetime.utcnow)

    placement_drive = relationship("PlacementDrive", back_populates="jobs")
    saved_jobs = relationship("SavedJob", back_populates="job", cascade="all, delete-orphan")
    applications = relationship("Application", back_populates="job", cascade="all, delete-orphan")

class SavedJob(Base):
    __tablename__ = "saved_jobs"
    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.user_id", ondelete="CASCADE"), nullable=False)
    job_id = Column(Integer, ForeignKey("jobs.id", ondelete="CASCADE"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    student = relationship("Student", back_populates="saved_jobs")
    job = relationship("Job", back_populates="saved_jobs")

class Application(Base):
    __tablename__ = "applications"
    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.user_id", ondelete="CASCADE"), index=True, nullable=False)
    job_id = Column(Integer, ForeignKey("jobs.id", ondelete="CASCADE"), index=True, nullable=False)
    resume_id = Column(Integer, ForeignKey("resumes.id", ondelete="SET NULL"), nullable=True)
    status = Column(String, default="Applied") # Applied, Eligible, OA Scheduled, OA Cleared, Technical, HR, Offer, Accepted, Rejected, Joined
    applied_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow)

    student = relationship("Student", back_populates="applications")
    job = relationship("Job", back_populates="applications")
    resume = relationship("Resume", back_populates="applications")
    interviews = relationship("Interview", back_populates="application", cascade="all, delete-orphan")
    internship = relationship("Internship", uselist=False, back_populates="application")

class Interview(Base):
    __tablename__ = "interviews"
    id = Column(Integer, primary_key=True, index=True)
    application_id = Column(Integer, ForeignKey("applications.id", ondelete="CASCADE"), index=True, nullable=False)
    date = Column(DateTime, nullable=False)
    time = Column(String, nullable=False)
    meet_link = Column(String, nullable=True)
    round_name = Column(String, nullable=False)
    status = Column(String, default="Scheduled") # Scheduled, Completed, Cancelled

    application = relationship("Application", back_populates="interviews")

class Internship(Base):
    __tablename__ = "internships"
    id = Column(Integer, primary_key=True, index=True)
    application_id = Column(Integer, ForeignKey("applications.id", ondelete="CASCADE"), nullable=False)
    student_id = Column(Integer, ForeignKey("students.user_id", ondelete="CASCADE"), nullable=False)
    company_id = Column(Integer, ForeignKey("companies.id", ondelete="CASCADE"), nullable=False)
    mentor_id = Column(Integer, ForeignKey("faculty.user_id", ondelete="SET NULL"), nullable=True)
    start_date = Column(DateTime, nullable=False)
    end_date = Column(DateTime, nullable=True)
    status = Column(String, default="Active") # Active, Completed, Terminated

    application = relationship("Application", back_populates="internship")
    student = relationship("Student", back_populates="internships")
    mentor = relationship("Faculty", back_populates="internships")
    weekly_logs = relationship("WeeklyLog", back_populates="internship", cascade="all, delete-orphan")
    feedbacks = relationship("Feedback", back_populates="internship", cascade="all, delete-orphan")

class WeeklyLog(Base):
    __tablename__ = "weekly_logs"
    id = Column(Integer, primary_key=True, index=True)
    internship_id = Column(Integer, ForeignKey("internships.id", ondelete="CASCADE"), nullable=False)
    week_number = Column(Integer, nullable=False)
    tasks_done = Column(Text, nullable=False)
    problems_faced = Column(Text, nullable=True)
    skills_learned = Column(Text, nullable=True)
    hours_worked = Column(Float, nullable=False)
    file_id = Column(Integer, ForeignKey("files.id", ondelete="SET NULL"), nullable=True)
    status = Column(String, default="Pending") # Pending, Approved, Rejected
    comment = Column(Text, nullable=True)
    grade = Column(String, nullable=True)

    internship = relationship("Internship", back_populates="weekly_logs")
    file = relationship("File", back_populates="weekly_log")

class Feedback(Base):
    __tablename__ = "feedbacks"
    id = Column(Integer, primary_key=True, index=True)
    internship_id = Column(Integer, ForeignKey("internships.id", ondelete="CASCADE"), nullable=False)
    reviewer_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    review_type = Column(String, nullable=False) # Mid-term, Final
    rating = Column(Integer, nullable=False) # 1-5
    comments = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    internship = relationship("Internship", back_populates="feedbacks")

class ExperiencePost(Base):
    __tablename__ = "experience_posts"
    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.user_id", ondelete="CASCADE"), nullable=False)
    company_id = Column(Integer, ForeignKey("companies.id", ondelete="CASCADE"), nullable=False)
    role = Column(String, nullable=False)
    questions = Column(Text, nullable=False)
    difficulty = Column(String, nullable=False) # Easy, Medium, Hard
    tips = Column(Text, nullable=True)
    result = Column(String, nullable=False) # Selected, Rejected
    created_at = Column(DateTime, default=datetime.utcnow)

    student = relationship("Student", back_populates="experience_posts")
    company = relationship("Company", back_populates="experience_posts")

class Announcement(Base):
    __tablename__ = "announcements"
    id = Column(Integer, primary_key=True, index=True)
    tpo_id = Column(Integer, ForeignKey("tpos.user_id", ondelete="CASCADE"), nullable=False)
    title = Column(String, nullable=False)
    content = Column(Text, nullable=False)
    category = Column(String, nullable=False) # placement, internship, interview, assessment, general
    created_at = Column(DateTime, default=datetime.utcnow)

    tpo = relationship("TPO", back_populates="announcements")

class Event(Base):
    __tablename__ = "events"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    event_date = Column(DateTime, nullable=False)
    category = Column(String, nullable=False) # placement, internship, interview, assessment, general
    location = Column(String, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

class FAQ(Base):
    __tablename__ = "faqs"
    id = Column(Integer, primary_key=True, index=True)
    question = Column(String, nullable=False)
    answer = Column(Text, nullable=False)
    category = Column(String, nullable=False)

class AuditLog(Base):
    __tablename__ = "audit_logs"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    action = Column(String, nullable=False)
    time = Column(DateTime, default=datetime.utcnow)
    ip_address = Column(String, nullable=True)
    status = Column(String, nullable=False)

    user = relationship("User", back_populates="audit_logs")

class ActivityLog(Base):
    __tablename__ = "activity_logs"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    action = Column(String, nullable=False)
    time = Column(DateTime, default=datetime.utcnow)
    details = Column(Text, nullable=True)

    user = relationship("User", back_populates="activity_logs")

class Notification(Base):
    __tablename__ = "notifications"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    title = Column(String, nullable=False)
    message = Column(Text, nullable=False)
    is_read = Column(Boolean, default=False)
    category = Column(String, default="general") # placement, internship, interview, assessment, general
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="notifications")
