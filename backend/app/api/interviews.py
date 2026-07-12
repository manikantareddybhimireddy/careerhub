from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime
from typing import List, Any, Optional

from app.database import get_db
from app.models.models import User, Interview, Application, Job, Notification, ActivityLog, Student
from app.schemas.schemas import InterviewCreate, InterviewResponse
from app.core.security import get_current_user, RoleChecker

router = APIRouter()

@router.post("/", response_model=InterviewResponse)
def schedule_interview(
    interview_in: InterviewCreate,
    current_user: User = Depends(RoleChecker(["recruiter", "tpo", "admin"])),
    db: Session = Depends(get_db)
):
    # Verify application exists
    application = db.query(Application).filter(Application.id == interview_in.application_id).first()
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")
        
    # Recruiter check: must own the job drive
    if current_user.role.name == "recruiter":
        if application.job.placement_drive.company_id != current_user.recruiter.company_id:
            raise HTTPException(status_code=403, detail="You can only schedule interviews for your company's applicants")
            
    db_interview = Interview(
        application_id=interview_in.application_id,
        date=interview_in.date,
        time=interview_in.time,
        meet_link=interview_in.meet_link,
        round_name=interview_in.round_name,
        status="Scheduled"
    )
    db.add(db_interview)
    db.commit()
    db.refresh(db_interview)
    
    # Notify student
    notif = Notification(
        user_id=application.student_id,
        title="Interview Scheduled",
        message=f"You have been scheduled for the interview round '{interview_in.round_name}' on {interview_in.date.strftime('%Y-%m-%d')} at {interview_in.time}. Meet Link: {interview_in.meet_link or 'TBD'}",
        category="interview"
    )
    db.add(notif)
    
    # Log activity
    log = ActivityLog(
        user_id=current_user.id,
        action="Scheduled Interview",
        details=f"Interview ID: {db_interview.id} scheduled for Application ID: {interview_in.application_id}"
    )
    db.add(log)
    db.commit()
    
    return db_interview

@router.get("/", response_model=List[InterviewResponse])
def get_interviews(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    role_name = current_user.role.name
    query = db.query(Interview)
    
    if role_name == "student":
        # Student sees their own interviews
        query = query.join(Application).filter(Application.student_id == current_user.id)
    elif role_name == "recruiter":
        # Recruiter sees interviews for their company
        company_id = current_user.recruiter.company_id
        query = query.join(Application).join(Application.job).join(Job.placement_drive).filter(Job.placement_drive.has(company_id=company_id))
    elif role_name == "faculty_mentor":
        # Mentors see interviews for students assigned to their department
        dept_id = current_user.faculty.department_id
        query = query.join(Application).join(Application.student).filter(Student.department_id == dept_id)
        
    return query.all()

@router.put("/{interview_id}", response_model=InterviewResponse)
def update_interview_status(
    interview_id: int,
    status_str: str, # Scheduled, Completed, Cancelled
    current_user: User = Depends(RoleChecker(["recruiter", "tpo", "admin"])),
    db: Session = Depends(get_db)
):
    interview = db.query(Interview).filter(Interview.id == interview_id).first()
    if not interview:
        raise HTTPException(status_code=404, detail="Interview not found")
        
    # Recruiter check
    if current_user.role.name == "recruiter":
        if interview.application.job.placement_drive.company_id != current_user.recruiter.company_id:
            raise HTTPException(status_code=403, detail="You can only modify interviews for your company's applicants")
            
    interview.status = status_str
    db.commit()
    db.refresh(interview)
    
    # Notify student
    notif = Notification(
        user_id=interview.application.student_id,
        title="Interview Status Updated",
        message=f"Your interview for round '{interview.round_name}' is now marked as '{status_str}'.",
        category="interview"
    )
    db.add(notif)
    
    # Log activity
    log = ActivityLog(
        user_id=current_user.id,
        action="Updated Interview Status",
        details=f"Interview ID: {interview_id} status changed to {status_str}"
    )
    db.add(log)
    db.commit()
    
    return interview
