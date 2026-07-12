from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime
from typing import List, Any, Optional

from app.database import get_db
from app.models.models import User, Internship, WeeklyLog, Feedback, Notification, ActivityLog, File
from app.schemas.schemas import (
    InternshipResponse, WeeklyLogCreate, WeeklyLogResponse, WeeklyLogReview, FeedbackCreate, FeedbackResponse
)
from app.core.security import get_current_user, RoleChecker

router = APIRouter()

@router.get("/", response_model=List[InternshipResponse])
def get_internships(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    role_name = current_user.role.name
    query = db.query(Internship)
    
    if role_name == "student":
        query = query.filter(Internship.student_id == current_user.id)
    elif role_name == "recruiter":
        company_id = current_user.recruiter.company_id
        query = query.filter(Internship.company_id == company_id)
    elif role_name == "faculty_mentor":
        query = query.filter(Internship.mentor_id == current_user.id)
        
    return query.all()

@router.get("/{internship_id}", response_model=InternshipResponse)
def get_internship(
    internship_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    internship = db.query(Internship).filter(Internship.id == internship_id).first()
    if not internship:
        raise HTTPException(status_code=404, detail="Internship record not found")
        
    # Permission checks
    if current_user.role.name == "student" and internship.student_id != current_user.id:
         raise HTTPException(status_code=403, detail="Access denied")
    elif current_user.role.name == "recruiter" and internship.company_id != current_user.recruiter.company_id:
         raise HTTPException(status_code=403, detail="Access denied")
    elif current_user.role.name == "faculty_mentor" and internship.mentor_id != current_user.id:
         raise HTTPException(status_code=403, detail="Access denied")
         
    return internship

# ----------------- WEEKLY LOGS ROUTERS -----------------
@router.post("/{internship_id}/logs", response_model=WeeklyLogResponse)
def submit_weekly_log(
    internship_id: int,
    log_in: WeeklyLogCreate,
    current_user: User = Depends(RoleChecker(["student"])),
    db: Session = Depends(get_db)
):
    internship = db.query(Internship).filter(Internship.id == internship_id, Internship.student_id == current_user.id).first()
    if not internship:
        raise HTTPException(status_code=404, detail="Internship not found or does not belong to you")
        
    # Check if this week number is already submitted
    existing = db.query(WeeklyLog).filter(
        WeeklyLog.internship_id == internship_id,
        WeeklyLog.week_number == log_in.week_number
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail=f"Log for week {log_in.week_number} already submitted")
        
    db_log = WeeklyLog(
        internship_id=internship_id,
        week_number=log_in.week_number,
        tasks_done=log_in.tasks_done,
        problems_faced=log_in.problems_faced,
        skills_learned=log_in.skills_learned,
        hours_worked=log_in.hours_worked,
        file_id=log_in.file_id,
        status="Pending"
    )
    db.add(db_log)
    db.commit()
    db.refresh(db_log)
    
    # Notify mentor
    if internship.mentor_id:
        notif = Notification(
            user_id=internship.mentor_id,
            title="Weekly Log Submitted",
            message=f"Student {current_user.name} submitted internship log for Week {log_in.week_number}.",
            category="internship"
        )
        db.add(notif)
        
    # Log activity
    log = ActivityLog(
        user_id=current_user.id,
        action="Submitted Weekly Log",
        details=f"Submitted log ID: {db_log.id} for Week: {log_in.week_number}"
    )
    db.add(log)
    db.commit()
    
    return db_log

@router.get("/{internship_id}/logs", response_model=List[WeeklyLogResponse])
def get_weekly_logs(
    internship_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Verify permission
    internship = db.query(Internship).filter(Internship.id == internship_id).first()
    if not internship:
        raise HTTPException(status_code=404, detail="Internship not found")
        
    if current_user.role.name == "student" and internship.student_id != current_user.id:
         raise HTTPException(status_code=403, detail="Access denied")
    elif current_user.role.name == "recruiter" and internship.company_id != current_user.recruiter.company_id:
         raise HTTPException(status_code=403, detail="Access denied")
    elif current_user.role.name == "faculty_mentor" and internship.mentor_id != current_user.id:
         raise HTTPException(status_code=403, detail="Access denied")
         
    return db.query(WeeklyLog).filter(WeeklyLog.internship_id == internship_id).all()

@router.put("/logs/{log_id}/review", response_model=WeeklyLogResponse)
def review_weekly_log(
    log_id: int,
    review_in: WeeklyLogReview,
    current_user: User = Depends(RoleChecker(["faculty_mentor", "tpo", "admin"])),
    db: Session = Depends(get_db)
):
    log_record = db.query(WeeklyLog).filter(WeeklyLog.id == log_id).first()
    if not log_record:
        raise HTTPException(status_code=404, detail="Weekly log record not found")
        
    # Mentor check
    if current_user.role.name == "faculty_mentor":
        if log_record.internship.mentor_id != current_user.id:
            raise HTTPException(status_code=403, detail="You are not the assigned mentor for this student")
            
    log_record.status = review_in.status
    log_record.comment = review_in.comment
    log_record.grade = review_in.grade
    db.commit()
    
    # Notify student
    notif = Notification(
        user_id=log_record.internship.student_id,
        title="Weekly Log Reviewed",
        message=f"Your log for Week {log_record.week_number} has been reviewed and marked as '{review_in.status}' by your mentor.",
        category="internship"
    )
    db.add(notif)
    
    # Log activity
    log = ActivityLog(
        user_id=current_user.id,
        action="Reviewed Weekly Log",
        details=f"Reviewed log ID: {log_id}, status: {review_in.status}, grade: {review_in.grade}"
    )
    db.add(log)
    db.commit()
    
    return log_record

# ----------------- FEEDBACK & RUBRICS ROUTERS -----------------
@router.post("/{internship_id}/feedback", response_model=FeedbackResponse)
def submit_feedback(
    internship_id: int,
    feedback_in: FeedbackCreate,
    current_user: User = Depends(RoleChecker(["faculty_mentor", "recruiter"])),
    db: Session = Depends(get_db)
):
    internship = db.query(Internship).filter(Internship.id == internship_id).first()
    if not internship:
        raise HTTPException(status_code=404, detail="Internship not found")
        
    # Mentor check
    if current_user.role.name == "faculty_mentor" and internship.mentor_id != current_user.id:
        raise HTTPException(status_code=403, detail="You are not the assigned mentor for this student")
    # Recruiter check
    if current_user.role.name == "recruiter" and internship.company_id != current_user.recruiter.company_id:
        raise HTTPException(status_code=403, detail="You are not the employer recruiter for this student")
        
    db_feedback = Feedback(
        internship_id=internship_id,
        reviewer_id=current_user.id,
        review_type=feedback_in.review_type,
        rating=feedback_in.rating,
        comments=feedback_in.comments
    )
    db.add(db_feedback)
    db.commit()
    db.refresh(db_feedback)
    
    # Notify student
    notif = Notification(
        user_id=internship.student_id,
        title="Internship Feedback Received",
        message=f"You have received new feedback from your evaluator ({current_user.name}).",
        category="internship"
    )
    db.add(notif)
    
    # Log activity
    log = ActivityLog(
        user_id=current_user.id,
        action="Submitted Internship Feedback",
        details=f"Evaluated Internship ID: {internship_id}, Review Type: {feedback_in.review_type}, Rating: {feedback_in.rating}"
    )
    db.add(log)
    db.commit()
    
    return db_feedback

@router.get("/{internship_id}/feedback", response_model=List[FeedbackResponse])
def get_feedbacks(
    internship_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    internship = db.query(Internship).filter(Internship.id == internship_id).first()
    if not internship:
        raise HTTPException(status_code=404, detail="Internship not found")
        
    # Anyone associated with the internship can view feedbacks
    if current_user.role.name == "student" and internship.student_id != current_user.id:
         raise HTTPException(status_code=403, detail="Access denied")
    elif current_user.role.name == "recruiter" and internship.company_id != current_user.recruiter.company_id:
         raise HTTPException(status_code=403, detail="Access denied")
    elif current_user.role.name == "faculty_mentor" and internship.mentor_id != current_user.id:
         raise HTTPException(status_code=403, detail="Access denied")
         
    return db.query(Feedback).filter(Feedback.internship_id == internship_id).all()
