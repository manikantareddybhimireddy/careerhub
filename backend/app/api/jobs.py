from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime
from typing import List, Any, Optional

from app.database import get_db
from app.models.models import User, PlacementDrive, Job, Student, Company, ActivityLog, AuditLog
from app.schemas.schemas import (
    PlacementDriveCreate, PlacementDriveResponse, JobCreate, JobResponse
)
from app.core.security import get_current_user, RoleChecker

router = APIRouter()

# ----------------- PLACEMENT DRIVE ROUTERS -----------------
@router.post("/drives", response_model=PlacementDriveResponse)
def create_placement_drive(
    drive_in: PlacementDriveCreate,
    current_user: User = Depends(RoleChecker(["tpo", "admin"])),
    db: Session = Depends(get_db)
):
    # Verify company exists and is approved
    company = db.query(Company).filter(Company.id == drive_in.company_id).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
    if company.status != "Approved":
        raise HTTPException(status_code=400, detail="Cannot create placement drive for an unverified company")
        
    db_drive = PlacementDrive(
        company_id=drive_in.company_id,
        title=drive_in.title,
        description=drive_in.description,
        registration_deadline=drive_in.registration_deadline,
        drive_date=drive_in.drive_date,
        venue=drive_in.venue,
        status="Upcoming"
    )
    db.add(db_drive)
    db.commit()
    db.refresh(db_drive)
    
    # Audit log
    audit = AuditLog(
        user_id=current_user.id,
        action="Created Placement Drive",
        status=f"Drive ID: {db_drive.id}, Title: {db_drive.title}"
    )
    db.add(audit)
    db.commit()
    
    return db_drive

@router.get("/drives", response_model=List[PlacementDriveResponse])
def get_placement_drives(
    status_filter: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(PlacementDrive)
    if status_filter:
        query = query.filter(PlacementDrive.status == status_filter)
    return query.all()

@router.put("/drives/{drive_id}", response_model=PlacementDriveResponse)
def update_placement_drive(
    drive_id: int,
    status_str: str, # Upcoming, Ongoing, Completed
    current_user: User = Depends(RoleChecker(["tpo", "admin"])),
    db: Session = Depends(get_db)
):
    drive = db.query(PlacementDrive).filter(PlacementDrive.id == drive_id).first()
    if not drive:
        raise HTTPException(status_code=404, detail="Placement drive not found")
        
    drive.status = status_str
    db.commit()
    db.refresh(drive)
    
    # Audit log
    audit = AuditLog(
        user_id=current_user.id,
        action=f"Updated Placement Drive status to {status_str}",
        status=f"Drive ID: {drive_id}"
    )
    db.add(audit)
    db.commit()
    
    return drive

# ----------------- JOB LISTINGS ROUTERS -----------------
@router.post("/listings", response_model=JobResponse)
def create_job_listing(
    job_in: JobCreate,
    current_user: User = Depends(RoleChecker(["recruiter", "tpo", "admin"])),
    db: Session = Depends(get_db)
):
    # Verify drive exists
    drive = db.query(PlacementDrive).filter(PlacementDrive.id == job_in.drive_id).first()
    if not drive:
        raise HTTPException(status_code=404, detail="Placement drive not found")
        
    # Recruiter can only create job listings for their own company's drive
    if current_user.role.name == "recruiter":
        if current_user.recruiter.company_id != drive.company_id:
            raise HTTPException(
                status_code=403,
                detail="You do not have permission to post jobs for this placement drive"
            )
            
    db_job = Job(
        drive_id=job_in.drive_id,
        title=job_in.title,
        description=job_in.description,
        requirements=job_in.requirements,
        package_lpa=job_in.package_lpa,
        location=job_in.location,
        job_type=job_in.job_type,
        eligibility_cgpa=job_in.eligibility_cgpa,
        status="Active"
    )
    db.add(db_job)
    db.commit()
    db.refresh(db_job)
    
    # Log activity
    log = ActivityLog(
        user_id=current_user.id,
        action="Posted Job Listing",
        details=f"Posted job ID: {db_job.id}, Title: {db_job.title} for Drive ID: {job_in.drive_id}"
    )
    db.add(log)
    db.commit()
    
    return db_job

@router.get("/listings", response_model=List[JobResponse])
def get_job_listings(
    eligible_only: bool = False,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(Job).filter(Job.status == "Active")
    
    # If student is checking and eligible_only is requested, filter based on student CGPA
    if eligible_only and current_user.role.name == "student":
        student = db.query(Student).filter(Student.user_id == current_user.id).first()
        if student:
            query = query.filter(Job.eligibility_cgpa <= student.cgpa)
            
    return query.all()

@router.get("/listings/{job_id}", response_model=JobResponse)
def get_job_listing(job_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job listing not found")
    return job

@router.get("/listings/{job_id}/eligible")
def check_job_eligibility(
    job_id: int,
    current_user: User = Depends(RoleChecker(["student"])),
    db: Session = Depends(get_db)
):
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job listing not found")
        
    student = db.query(Student).filter(Student.user_id == current_user.id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student profile not found")
        
    is_eligible = student.cgpa >= job.eligibility_cgpa
    
    return {
        "job_id": job_id,
        "eligible": is_eligible,
        "student_cgpa": student.cgpa,
        "required_cgpa": job.eligibility_cgpa,
        "reason": None if is_eligible else f"Your CGPA ({student.cgpa}) is below the required cutoff ({job.eligibility_cgpa})."
    }
