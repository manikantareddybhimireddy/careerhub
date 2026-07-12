from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime
from typing import List, Any, Optional

from app.database import get_db
from app.models.models import User, Application, Student, Job, Resume, ActivityLog, AuditLog, Notification
from app.schemas.schemas import ApplicationCreate, ApplicationResponse, ApplicationStatusUpdate
from app.core.security import get_current_user, RoleChecker

router = APIRouter()

# Categories of status
VALID_STATUSES = [
    "Applied", "Eligible", "OA Scheduled", "OA Cleared", "Technical", "HR", "Offer", "Accepted", "Rejected", "Joined"
]

@router.post("/", response_model=ApplicationResponse)
def apply_to_job(
    app_in: ApplicationCreate,
    current_user: User = Depends(RoleChecker(["student"])),
    db: Session = Depends(get_db)
):
    student = db.query(Student).filter(Student.user_id == current_user.id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student profile not found")
        
    job = db.query(Job).filter(Job.id == app_in.job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job listing not found")
    if job.status != "Active":
        raise HTTPException(status_code=400, detail="Cannot apply to a closed job listing")
        
    # Check eligibility
    if student.cgpa < job.eligibility_cgpa:
        raise HTTPException(
            status_code=400,
            detail=f"You do not meet the CGPA cutoff ({job.eligibility_cgpa}) for this job."
        )
        
    # Verify resume belongs to student
    resume = db.query(Resume).filter(Resume.id == app_in.resume_id, Resume.student_id == current_user.id).first()
    if not resume:
        raise HTTPException(status_code=404, detail="Selected resume not found or does not belong to you")
        
    # Check if already applied
    existing = db.query(Application).filter(
        Application.student_id == current_user.id,
        Application.job_id == app_in.job_id
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="You have already applied for this job listing")
        
    db_app = Application(
        student_id=current_user.id,
        job_id=app_in.job_id,
        resume_id=app_in.resume_id,
        status="Applied"
    )
    db.add(db_app)
    db.commit()
    db.refresh(db_app)
    
    # Notify student
    notif = Notification(
        user_id=current_user.id,
        title="Application Submitted",
        message=f"Your application for '{job.title}' at {job.placement_drive.company.name} has been submitted.",
        category="placement"
    )
    db.add(notif)
    
    # Log activity
    log = ActivityLog(
        user_id=current_user.id,
        action="Applied to Job",
        details=f"Applied to Job ID: {job.id}, Application ID: {db_app.id}"
    )
    db.add(log)
    db.commit()
    
    return db_app

@router.get("/", response_model=List[ApplicationResponse])
def get_applications(
    job_id: Optional[int] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(Application)
    
    if current_user.role.name == "student":
        # Students only see their own
        query = query.filter(Application.student_id == current_user.id)
    elif current_user.role.name == "recruiter":
        # Recruiters see applications for their own company's jobs
        company_id = current_user.recruiter.company_id
        query = query.join(Job).join(Job.placement_drive).filter(Job.placement_drive.has(company_id=company_id))
    
    if job_id:
        query = query.filter(Application.job_id == job_id)
        
    return query.all()

@router.get("/{app_id}", response_model=ApplicationResponse)
def get_application(app_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    app = db.query(Application).filter(Application.id == app_id).first()
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")
        
    # Permission checks
    if current_user.role.name == "student" and app.student_id != current_user.id:
        raise HTTPException(status_code=403, detail="You do not have permission to view this application")
    elif current_user.role.name == "recruiter":
        rec = current_user.recruiter
        if app.job.placement_drive.company_id != rec.company_id:
            raise HTTPException(status_code=403, detail="You do not have permission to view this application")
            
    return app

@router.put("/{app_id}/status", response_model=ApplicationResponse)
def update_application_status(
    app_id: int,
    status_in: ApplicationStatusUpdate,
    current_user: User = Depends(RoleChecker(["recruiter", "tpo", "admin"])),
    db: Session = Depends(get_db)
):
    if status_in.status not in VALID_STATUSES:
        raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of: {', '.join(VALID_STATUSES)}")
        
    app = db.query(Application).filter(Application.id == app_id).first()
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")
        
    # Recruiter check
    if current_user.role.name == "recruiter":
        if app.job.placement_drive.company_id != current_user.recruiter.company_id:
            raise HTTPException(status_code=403, detail="You can only manage applications for your own company")
            
    old_status = app.status
    app.status = status_in.status
    app.updated_at = datetime.utcnow()
    db.commit()
    
    # Notify student
    notif = Notification(
        user_id=app.student_id,
        title="Application Status Updated",
        message=f"Your application status for '{app.job.title}' was updated from '{old_status}' to '{status_in.status}'.",
        category="placement"
    )
    db.add(notif)
    
    # Log activity
    log = ActivityLog(
        user_id=current_user.id,
        action="Updated Application Status",
        details=f"Application ID: {app_id} status changed from {old_status} to {status_in.status}"
    )
    db.add(log)
    db.commit()
    
    return app
