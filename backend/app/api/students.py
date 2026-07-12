from fastapi import APIRouter, Depends, HTTPException, UploadFile, File as FastAPIFile, Form, status
from sqlalchemy.orm import Session
import os
import shutil
from datetime import datetime
from typing import List, Any

from app.database import get_db
from app.models.models import (
    User, Student, File, Resume, Certificate, Skill, SavedJob, Job, ActivityLog, student_skills, Application, Internship
)
from app.schemas.schemas import (
    StudentResponse, StudentUpdate, ResumeResponse, CertificateResponse, SavedJobResponse, ChangePasswordRequest
)
from app.core.security import get_current_user, RoleChecker, verify_password, get_password_hash
from app.core.storage import ensure_buckets_exist, upload_file, get_file_url

router = APIRouter()

# Initialize Supabase storage buckets if configured
ensure_buckets_exist()

UPLOAD_DIR = "./uploads"
if not os.path.exists(UPLOAD_DIR):
    os.makedirs(UPLOAD_DIR)

# Helper to calculate readiness score
def calculate_readiness(student: Student, db: Session) -> dict:
    # 1. Profile Completion (25%)
    fields = [
        student.branch,
        student.year,
        student.section,
        student.phone_number,
        student.dob,
        student.gender,
        student.address,
        student.bio,
        student.profile_photo
    ]
    non_null_fields = [f for f in fields if f is not None and str(f).strip() != ""]
    completion_pct = int((len(non_null_fields) / len(fields)) * 100)
    profile_score = completion_pct * 0.25

    # 2. Skills Added (20%)
    skills_count = len(student.skills)
    skills_score = min(100, skills_count * 20) * 0.20

    # 3. Projects Score (25%)
    projects_score = student.projects_score * 0.25

    # 4. Internship Status (15%)
    has_active_internship = db.query(Internship).filter(
        Internship.student_id == student.user_id,
        Internship.status == 'Active'
    ).first() is not None
    internship_score = 15.0 if has_active_internship else 0.0

    # 5. Job Applications (15%)
    app_count = db.query(Application).filter(Application.student_id == student.user_id).count()
    applications_score = min(100, app_count * 33.4) * 0.15

    total_readiness = profile_score + skills_score + projects_score + internship_score + applications_score

    # Suggestions list
    suggestions = []
    if completion_pct < 80:
        suggestions.append("Complete all student profile card details (bio, address, photo) to boost profile completion index.")
    if skills_count < 5:
        suggestions.append("Add at least 5 technical or professional skills to your profile card.")
    if student.projects_score < 70:
        suggestions.append("Document more hands-on coding/engineering projects on your profile to raise projects index.")
    if not has_active_internship:
        suggestions.append("Apply to drives and get assigned to an active industry internship.")
    if app_count < 3:
        suggestions.append("Apply to at least 3 placement drives to build pipelines and interview experience.")

    return {
        "score": round(total_readiness, 1),
        "breakdown": {
            "profile": round(profile_score, 1),
            "skills": round(skills_score, 1),
            "projects": round(projects_score, 1),
            "internship": round(internship_score, 1),
            "applications": round(applications_score, 1),
            "communication": 0.0 # Keep standard structure to match Pydantic schemas (can remain 0)
        },
        "suggestions": suggestions
    }

@router.get("/me", response_model=StudentResponse)
def get_student_me(current_user: User = Depends(RoleChecker(["student"])), db: Session = Depends(get_db)):
    student = db.query(Student).filter(Student.user_id == current_user.id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student profile not found")
    return student

@router.put("/me", response_model=StudentResponse)
def update_student_me(
    profile_in: StudentUpdate,
    current_user: User = Depends(RoleChecker(["student"])),
    db: Session = Depends(get_db)
):
    student = db.query(Student).filter(Student.user_id == current_user.id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student profile not found")
        
    # Update User.name if provided
    if profile_in.name is not None:
        current_user.name = profile_in.name
        db.add(current_user)

    if profile_in.cgpa is not None:
        student.cgpa = profile_in.cgpa
    if profile_in.dsa_score is not None:
        student.dsa_score = profile_in.dsa_score
    if profile_in.communication_score is not None:
        student.communication_score = profile_in.communication_score
    if profile_in.projects_score is not None:
        student.projects_score = profile_in.projects_score
        
    # New Profile Fields
    if profile_in.profile_photo is not None:
        student.profile_photo = profile_in.profile_photo
    if profile_in.branch is not None:
        student.branch = profile_in.branch
    if profile_in.year is not None:
        student.year = profile_in.year
    if profile_in.section is not None:
        student.section = profile_in.section
    if profile_in.phone_number is not None:
        student.phone_number = profile_in.phone_number
    if profile_in.dob is not None:
        student.dob = profile_in.dob
    if profile_in.gender is not None:
        student.gender = profile_in.gender
    if profile_in.address is not None:
        student.address = profile_in.address
    if profile_in.bio is not None:
        student.bio = profile_in.bio

    if profile_in.skills is not None:
        # Re-link skills
        student.skills.clear()
        for skill_name in profile_in.skills:
            skill = db.query(Skill).filter(Skill.name == skill_name).first()
            if not skill:
                skill = Skill(name=skill_name)
                db.add(skill)
                db.commit()
                db.refresh(skill)
            student.skills.append(skill)
            
    db.commit()
    db.refresh(student)
    db.refresh(current_user)
    
    # Log activity
    log = ActivityLog(user_id=current_user.id, action="Updated Profile", details="Student updated CGPA/scores/skills/profile fields")
    db.add(log)
    db.commit()
    
    return student

@router.put("/change-password")
def change_password(
    password_in: ChangePasswordRequest,
    current_user: User = Depends(RoleChecker(["student"])),
    db: Session = Depends(get_db)
):
    # Verify current password
    if not verify_password(password_in.current_password, current_user.hashed_password):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Incorrect current password")
        
    # Validation checks for new password
    new_pw = password_in.new_password
    if len(new_pw) < 8:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="New password must be at least 8 characters long")
    if not any(c.isupper() for c in new_pw):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="New password must contain at least one uppercase letter")
    if not any(c.islower() for c in new_pw):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="New password must contain at least one lowercase letter")
    if not any(c.isdigit() for c in new_pw):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="New password must contain at least one number")
        
    # Check if confirm matches
    if new_pw != password_in.confirm_password:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="New password and confirm password do not match")
        
    # Check if same password
    if verify_password(new_pw, current_user.hashed_password):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="New password cannot be the same as the current password")
        
    # Hash and update
    current_user.hashed_password = get_password_hash(new_pw)
    db.add(current_user)
    db.commit()
    
    # Log activity
    log = ActivityLog(user_id=current_user.id, action="Changed Password", details="Student changed account password")
    db.add(log)
    db.commit()
    
    return {"message": "Password changed successfully"}

@router.post("/profile-photo")
def upload_profile_photo(
    file: UploadFile = FastAPIFile(...),
    current_user: User = Depends(RoleChecker(["student"])),
    db: Session = Depends(get_db)
):
    # Save to Supabase Storage
    file_ext = os.path.splitext(file.filename)[1]
    filename = f"avatar_{current_user.id}_{int(datetime.utcnow().timestamp())}{file_ext}"
    
    try:
        file_bytes = file.file.read()
        path_key = upload_file("profile-photos", filename, file_bytes, file.content_type)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to upload profile photo: {e}")
    
    # Update student profile photo
    student = db.query(Student).filter(Student.user_id == current_user.id).first()
    if student:
        student.profile_photo = path_key
        db.add(student)
        db.commit()
        db.refresh(student)
        
    # Log activity
    log = ActivityLog(user_id=current_user.id, action="Uploaded Profile Photo", details="Student uploaded new profile picture")
    db.add(log)
    db.commit()
        
    # Resolve the URL to return to the frontend
    resolved_url = get_file_url("profile-photos", path_key)
    return {"path": resolved_url}

@router.get("/readiness")
def get_readiness_score(current_user: User = Depends(RoleChecker(["student"])), db: Session = Depends(get_db)):
    student = db.query(Student).filter(Student.user_id == current_user.id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student profile not found")
    return calculate_readiness(student, db)

# ----------------- RESUMES ENDPOINTS -----------------
@router.post("/resumes", response_model=ResumeResponse)
def upload_resume(
    title: str = Form(...),
    file: UploadFile = FastAPIFile(...),
    current_user: User = Depends(RoleChecker(["student"])),
    db: Session = Depends(get_db)
):
    # Save to Supabase Storage
    file_extension = os.path.splitext(file.filename)[1]
    safe_filename = f"resume_{current_user.id}_{int(datetime.utcnow().timestamp())}{file_extension}"
    
    try:
        file_bytes = file.file.read()
        file_size = len(file_bytes)
        path_key = upload_file("resumes", safe_filename, file_bytes, file.content_type)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to upload resume to Supabase: {e}")
    
    # Create File record
    db_file = File(
        name=file.filename,
        path=path_key,
        type=file_extension.replace(".", ""),
        size_bytes=file_size,
        uploaded_by_user_id=current_user.id
    )
    db.add(db_file)
    db.commit()
    db.refresh(db_file)
    
    # Create Resume record
    # Check if there are other resumes. If none, set as primary
    existing_resumes = db.query(Resume).filter(Resume.student_id == current_user.id).count()
    is_primary = True if existing_resumes == 0 else False
    
    db_resume = Resume(
        student_id=current_user.id,
        file_id=db_file.id,
        title=title,
        version=existing_resumes + 1,
        is_primary=is_primary
    )
    db.add(db_resume)
    
    # Log activity
    log = ActivityLog(user_id=current_user.id, action="Uploaded Resume", details=f"Uploaded: {title}")
    db.add(log)
    db.commit()
    db.refresh(db_resume)
    
    return db_resume

@router.get("/resumes", response_model=List[ResumeResponse])
def get_resumes(current_user: User = Depends(RoleChecker(["student", "recruiter", "tpo"])), db: Session = Depends(get_db)):
    if current_user.role.name == "student":
        student_id = current_user.id
    else:
        # Recruiters and TPOs need to pass a student_id parameter or fetch specifically.
        # We assume student endpoint checks for logged in student
        student_id = current_user.id
        
    return db.query(Resume).filter(Resume.student_id == student_id).all()

@router.put("/resumes/{resume_id}/primary", response_model=ResumeResponse)
def set_primary_resume(
    resume_id: int,
    current_user: User = Depends(RoleChecker(["student"])),
    db: Session = Depends(get_db)
):
    resume = db.query(Resume).filter(Resume.id == resume_id, Resume.student_id == current_user.id).first()
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
        
    # Mark all other resumes of this student as not primary
    db.query(Resume).filter(Resume.student_id == current_user.id).update({Resume.is_primary: False})
    resume.is_primary = True
    db.commit()
    db.refresh(resume)
    
    # Log activity
    log = ActivityLog(user_id=current_user.id, action="Set Primary Resume", details=f"Set primary resume ID: {resume_id}")
    db.add(log)
    db.commit()
    
    return resume

@router.delete("/resumes/{resume_id}")
def delete_resume(
    resume_id: int,
    current_user: User = Depends(RoleChecker(["student"])),
    db: Session = Depends(get_db)
):
    resume = db.query(Resume).filter(Resume.id == resume_id, Resume.student_id == current_user.id).first()
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
        
    # Delete from local uploads folder if it exists
    file_record = resume.file
    if file_record and os.path.exists(f".{file_record.path}"):
        try:
            os.remove(f".{file_record.path}")
        except Exception:
            pass
            
    db.delete(resume)
    if file_record:
        db.delete(file_record)
    db.commit()
    
    # Log activity
    log = ActivityLog(user_id=current_user.id, action="Deleted Resume", details=f"Deleted resume ID: {resume_id}")
    db.add(log)
    db.commit()
    
    return {"message": "Resume successfully deleted"}

# ----------------- CERTIFICATES ENDPOINTS -----------------
@router.post("/certificates", response_model=CertificateResponse)
def upload_certificate(
    title: str = Form(...),
    issuer: str = Form(...),
    issue_date: str = Form(...), # Format: YYYY-MM-DD
    file: UploadFile = FastAPIFile(...),
    current_user: User = Depends(RoleChecker(["student"])),
    db: Session = Depends(get_db)
):
    # Parse date
    try:
        parsed_date = datetime.strptime(issue_date, "%Y-%m-%d")
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid date format. Use YYYY-MM-DD")
        
    # Save to Supabase Storage
    file_extension = os.path.splitext(file.filename)[1]
    safe_filename = f"cert_{current_user.id}_{int(datetime.utcnow().timestamp())}{file_extension}"
    
    try:
        file_bytes = file.file.read()
        file_size = len(file_bytes)
        path_key = upload_file("certificates", safe_filename, file_bytes, file.content_type)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to upload certificate to Supabase: {e}")
    
    # Create File record
    db_file = File(
        name=file.filename,
        path=path_key,
        type=file_extension.replace(".", ""),
        size_bytes=file_size,
        uploaded_by_user_id=current_user.id
    )
    db.add(db_file)
    db.commit()
    db.refresh(db_file)
    
    # Create Certificate
    db_cert = Certificate(
        student_id=current_user.id,
        file_id=db_file.id,
        title=title,
        issuer=issuer,
        issue_date=parsed_date
    )
    db.add(db_cert)
    
    # Log activity
    log = ActivityLog(user_id=current_user.id, action="Uploaded Certificate", details=f"Uploaded: {title} by {issuer}")
    db.add(log)
    db.commit()
    db.refresh(db_cert)
    
    return db_cert

@router.get("/certificates", response_model=List[CertificateResponse])
def get_certificates(current_user: User = Depends(RoleChecker(["student"])), db: Session = Depends(get_db)):
    return db.query(Certificate).filter(Certificate.student_id == current_user.id).all()

@router.delete("/certificates/{cert_id}")
def delete_certificate(
    cert_id: int,
    current_user: User = Depends(RoleChecker(["student"])),
    db: Session = Depends(get_db)
):
    cert = db.query(Certificate).filter(Certificate.id == cert_id, Certificate.student_id == current_user.id).first()
    if not cert:
        raise HTTPException(status_code=404, detail="Certificate not found")
        
    file_record = cert.file
    if file_record and os.path.exists(f".{file_record.path}"):
        try:
            os.remove(f".{file_record.path}")
        except Exception:
            pass
            
    db.delete(cert)
    if file_record:
        db.delete(file_record)
    db.commit()
    
    # Log activity
    log = ActivityLog(user_id=current_user.id, action="Deleted Certificate", details=f"Deleted certificate ID: {cert_id}")
    db.add(log)
    db.commit()
    
    return {"message": "Certificate successfully deleted"}

# ----------------- SAVED JOBS ENDPOINTS -----------------
@router.get("/saved-jobs", response_model=List[SavedJobResponse])
def get_saved_jobs(current_user: User = Depends(RoleChecker(["student"])), db: Session = Depends(get_db)):
    return db.query(SavedJob).filter(SavedJob.student_id == current_user.id).all()

@router.post("/saved-jobs/{job_id}", response_model=SavedJobResponse)
def save_job(
    job_id: int,
    current_user: User = Depends(RoleChecker(["student"])),
    db: Session = Depends(get_db)
):
    # Check if job exists
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job listing not found")
        
    # Check if already saved
    existing = db.query(SavedJob).filter(
        SavedJob.student_id == current_user.id,
        SavedJob.job_id == job_id
    ).first()
    if existing:
        return existing
        
    db_saved = SavedJob(student_id=current_user.id, job_id=job_id)
    db.add(db_saved)
    db.commit()
    db.refresh(db_saved)
    
    return db_saved

@router.delete("/saved-jobs/{job_id}")
def unsave_job(
    job_id: int,
    current_user: User = Depends(RoleChecker(["student"])),
    db: Session = Depends(get_db)
):
    saved = db.query(SavedJob).filter(
        SavedJob.student_id == current_user.id,
        SavedJob.job_id == job_id
    ).first()
    if not saved:
        raise HTTPException(status_code=404, detail="Saved job not found")
        
    db.delete(saved)
    db.commit()
    return {"message": "Job successfully unsaved"}
