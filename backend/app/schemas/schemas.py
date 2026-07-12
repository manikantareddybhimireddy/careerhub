from pydantic import BaseModel, EmailStr, Field, validator
from typing import List, Optional, Any
from datetime import datetime

# ----------------- TOKEN SCHEMAS -----------------
class Token(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str

class TokenPayload(BaseModel):
    sub: Optional[int] = None
    role: Optional[str] = None

# ----------------- USER SCHEMAS -----------------
class UserBase(BaseModel):
    email: EmailStr
    name: str

class UserCreate(UserBase):
    password: str
    role_id: int  # Link to Role ID (1: Admin, 2: TPO, 3: Faculty Mentor, 4: Recruiter, 5: Student)

class UserResponse(UserBase):
    id: int
    is_verified: bool
    role_id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str
    confirm_password: str

# ----------------- SKILL & FILE SCHEMAS -----------------
class SkillBase(BaseModel):
    name: str

class SkillResponse(SkillBase):
    id: int
    class Config:
        from_attributes = True

from pydantic import field_serializer
from app.core.storage import get_file_url

class FileResponse(BaseModel):
    id: int
    name: str
    path: str
    type: str
    size_bytes: int
    created_at: datetime

    @field_serializer('path')
    def serialize_path(self, v: str) -> str:
        if v.startswith("profile-photos/"):
            return get_file_url("profile-photos", v)
        elif v.startswith("resumes/"):
            return get_file_url("resumes", v)
        elif v.startswith("certificates/"):
            return get_file_url("certificates", v)
        return v

    class Config:
        from_attributes = True

# ----------------- STUDENT SCHEMAS -----------------
class StudentBase(BaseModel):
    cgpa: float
    department_id: int
    roll_number: str
    graduation_year: int

class StudentCreate(StudentBase):
    user_id: int
    dsa_score: Optional[int] = 0
    communication_score: Optional[int] = 0
    projects_score: Optional[int] = 0

class StudentUpdate(BaseModel):
    name: Optional[str] = None
    cgpa: Optional[float] = None
    dsa_score: Optional[int] = None
    communication_score: Optional[int] = None
    projects_score: Optional[int] = None
    skills: Optional[List[str]] = None
    
    # New Profile Fields
    profile_photo: Optional[str] = None
    branch: Optional[str] = None
    year: Optional[int] = None
    section: Optional[str] = None
    phone_number: Optional[str] = None
    dob: Optional[str] = None
    gender: Optional[str] = None
    address: Optional[str] = None
    bio: Optional[str] = None

    @validator('cgpa')
    def validate_cgpa(cls, v):
        if v is not None and (v < 0.0 or v > 10.0):
            raise ValueError('CGPA must be between 0.0 and 10.0')
        return v

    @validator('phone_number')
    def validate_phone_number(cls, v):
        import re
        if v is not None and v != "":
            if not re.match(r'^\+?[0-9]{7,15}$', v):
                raise ValueError('Phone number must be a valid format (e.g. +123456789 or 12345678)')
        return v

class StudentResponse(BaseModel):
    user_id: int
    cgpa: float
    department_id: int
    roll_number: str
    graduation_year: int
    status: str
    dsa_score: int
    communication_score: int
    projects_score: int
    user: UserResponse
    skills: List[SkillResponse] = []
    
    # New Profile Fields
    profile_photo: Optional[str] = None
    branch: Optional[str] = None
    year: Optional[int] = 1
    section: Optional[str] = None
    phone_number: Optional[str] = None
    dob: Optional[str] = None
    gender: Optional[str] = None
    address: Optional[str] = None
    bio: Optional[str] = None

    @field_serializer('profile_photo')
    def serialize_profile_photo(self, v: Optional[str]) -> Optional[str]:
        if v and v.startswith("profile-photos/"):
            return get_file_url("profile-photos", v)
        return v
    
    class Config:
        from_attributes = True

# ----------------- COMPANY SCHEMAS -----------------
class CompanyBase(BaseModel):
    name: str
    industry: str
    website: str
    description: Optional[str] = None
    logo_url: Optional[str] = None
    reg_number: str
    official_email: str

class CompanyCreate(CompanyBase):
    pass

class CompanyUpdate(BaseModel):
    name: Optional[str] = None
    industry: Optional[str] = None
    website: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None # Approved, Rejected, Pending

class CompanyResponse(CompanyBase):
    id: int
    status: str
    created_at: datetime
    class Config:
        from_attributes = True

# ----------------- PLACEMENT DRIVE SCHEMAS -----------------
class PlacementDriveBase(BaseModel):
    title: str
    description: Optional[str] = None
    registration_deadline: datetime
    drive_date: datetime
    venue: str

class PlacementDriveCreate(PlacementDriveBase):
    company_id: int

class PlacementDriveResponse(PlacementDriveBase):
    id: int
    company_id: int
    status: str
    company: CompanyResponse
    class Config:
        from_attributes = True

# ----------------- JOB SCHEMAS -----------------
class JobBase(BaseModel):
    title: str
    description: str
    requirements: str
    package_lpa: float
    location: str
    job_type: str # internship, full-time
    eligibility_cgpa: float

class JobCreate(JobBase):
    drive_id: int

class JobResponse(JobBase):
    id: int
    drive_id: int
    status: str
    created_at: datetime
    placement_drive: PlacementDriveResponse
    class Config:
        from_attributes = True

class SavedJobResponse(BaseModel):
    id: int
    student_id: int
    job_id: int
    created_at: datetime
    job: JobResponse
    class Config:
        from_attributes = True

# ----------------- RESUME & CERTIFICATE SCHEMAS -----------------
class ResumeBase(BaseModel):
    title: str
    is_primary: Optional[bool] = False

class ResumeCreate(ResumeBase):
    file_id: int

class ResumeResponse(ResumeBase):
    id: int
    student_id: int
    file_id: int
    version: int
    created_at: datetime
    file: FileResponse
    class Config:
        from_attributes = True

class CertificateCreate(BaseModel):
    title: str
    issuer: str
    issue_date: datetime
    file_id: int

class CertificateResponse(BaseModel):
    id: int
    student_id: int
    file_id: int
    title: str
    issuer: str
    issue_date: datetime
    created_at: datetime
    file: FileResponse
    class Config:
        from_attributes = True

# ----------------- APPLICATION SCHEMAS -----------------
class ApplicationCreate(BaseModel):
    job_id: int
    resume_id: int

class ApplicationStatusUpdate(BaseModel):
    status: str # Applied, Eligible, OA Scheduled, OA Cleared, Technical, HR, Offer, Accepted, Rejected, Joined

class ApplicationResponse(BaseModel):
    id: int
    student_id: int
    job_id: int
    resume_id: Optional[int] = None
    status: str
    applied_at: datetime
    updated_at: datetime
    job: JobResponse
    resume: Optional[ResumeResponse] = None
    
    class Config:
        from_attributes = True

# ----------------- INTERVIEW SCHEMAS -----------------
class InterviewCreate(BaseModel):
    application_id: int
    date: datetime
    time: str
    meet_link: Optional[str] = None
    round_name: str

class InterviewResponse(BaseModel):
    id: int
    application_id: int
    date: datetime
    time: str
    meet_link: Optional[str] = None
    round_name: str
    status: str
    class Config:
        from_attributes = True

# ----------------- INTERNSHIP & WEEKLY LOGS -----------------
class InternshipResponse(BaseModel):
    id: int
    application_id: int
    student_id: int
    company_id: int
    mentor_id: Optional[int] = None
    start_date: datetime
    end_date: Optional[datetime] = None
    status: str
    class Config:
        from_attributes = True

class WeeklyLogCreate(BaseModel):
    internship_id: int
    week_number: int
    tasks_done: str
    problems_faced: Optional[str] = None
    skills_learned: Optional[str] = None
    hours_worked: float
    file_id: Optional[int] = None

class WeeklyLogReview(BaseModel):
    status: str # Approved, Rejected
    comment: Optional[str] = None
    grade: Optional[str] = None

class WeeklyLogResponse(BaseModel):
    id: int
    internship_id: int
    week_number: int
    tasks_done: str
    problems_faced: Optional[str] = None
    skills_learned: Optional[str] = None
    hours_worked: float
    status: str
    comment: Optional[str] = None
    grade: Optional[str] = None
    file: Optional[FileResponse] = None
    class Config:
        from_attributes = True

class FeedbackCreate(BaseModel):
    internship_id: int
    review_type: str # Mid-term, Final
    rating: int
    comments: str

class FeedbackResponse(FeedbackCreate):
    id: int
    reviewer_id: int
    created_at: datetime
    class Config:
        from_attributes = True

# ----------------- KNOWLEDGE & OTHER SCHEMAS -----------------
class ExperiencePostCreate(BaseModel):
    company_id: int
    role: str
    questions: str
    difficulty: str # Easy, Medium, Hard
    tips: Optional[str] = None
    result: str # Selected, Rejected

class ExperiencePostResponse(ExperiencePostCreate):
    id: int
    student_id: int
    created_at: datetime
    company: CompanyResponse
    class Config:
        from_attributes = True

class AnnouncementCreate(BaseModel):
    title: str
    content: str
    category: str # placement, internship, interview, assessment, general

class AnnouncementResponse(AnnouncementCreate):
    id: int
    tpo_id: int
    created_at: datetime
    class Config:
        from_attributes = True

class EventCreate(BaseModel):
    title: str
    description: str
    event_date: datetime
    category: str
    location: str

class EventResponse(EventCreate):
    id: int
    created_at: datetime
    class Config:
        from_attributes = True

class FAQResponse(BaseModel):
    id: int
    question: str
    answer: str
    category: str
    class Config:
        from_attributes = True

class NotificationResponse(BaseModel):
    id: int
    user_id: int
    title: str
    message: str
    is_read: bool
    category: str
    created_at: datetime
    class Config:
        from_attributes = True

class AuditLogResponse(BaseModel):
    id: int
    user_id: int
    action: str
    time: datetime
    ip_address: Optional[str] = None
    status: str
    class Config:
        from_attributes = True

class ActivityLogResponse(BaseModel):
    id: int
    user_id: int
    action: str
    time: datetime
    details: Optional[str] = None
    class Config:
        from_attributes = True
