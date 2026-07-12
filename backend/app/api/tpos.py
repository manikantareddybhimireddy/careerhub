from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime
from typing import List, Any, Optional

from app.database import get_db
from app.models.models import (
    User, TPO, Student, Company, AuditLog, ActivityLog, Announcement, Event, FAQ, Department
)
from app.schemas.schemas import (
    AnnouncementCreate, AnnouncementResponse, EventCreate, EventResponse, FAQResponse, AuditLogResponse, ActivityLogResponse, StudentResponse
)
from app.core.security import get_current_user, RoleChecker

router = APIRouter()

# ----------------- STUDENT VERIFICATION -----------------
@router.get("/students", response_model=List[StudentResponse])
def get_all_students(
    department_id: Optional[int] = None,
    verified_only: Optional[bool] = None,
    current_user: User = Depends(RoleChecker(["tpo", "admin"])),
    db: Session = Depends(get_db)
):
    query = db.query(Student).join(User)
    if department_id:
        query = query.filter(Student.department_id == department_id)
    if verified_only is not None:
        query = query.filter(User.is_verified == verified_only)
        
    return query.all()

@router.put("/students/{student_id}/verify")
def verify_student(
    student_id: int,
    verify: bool,
    current_user: User = Depends(RoleChecker(["tpo", "admin"])),
    db: Session = Depends(get_db)
):
    student_user = db.query(User).filter(User.id == student_id).first()
    if not student_user:
        raise HTTPException(status_code=404, detail="Student user not found")
        
    student_user.is_verified = verify
    db.commit()
    
    # Audit log
    audit = AuditLog(
        user_id=current_user.id,
        action=f"Student verification set to {verify}",
        status=f"Student ID: {student_id}"
    )
    db.add(audit)
    db.commit()
    
    return {"message": f"Student verification successfully updated to {verify}"}

# ----------------- ANNOUNCEMENTS & EVENTS & FAQS -----------------
@router.post("/announcements", response_model=AnnouncementResponse)
def create_announcement(
    ann_in: AnnouncementCreate,
    current_user: User = Depends(RoleChecker(["tpo", "admin"])),
    db: Session = Depends(get_db)
):
    db_ann = Announcement(
        tpo_id=current_user.id,
        title=ann_in.title,
        content=ann_in.content,
        category=ann_in.category
    )
    db.add(db_ann)
    db.commit()
    db.refresh(db_ann)
    
    # Log activity
    log = ActivityLog(
        user_id=current_user.id,
        action="Created Announcement",
        details=f"Title: {ann_in.title}"
    )
    db.add(log)
    db.commit()
    
    return db_ann

@router.get("/announcements", response_model=List[AnnouncementResponse])
def get_announcements(db: Session = Depends(get_db)):
    return db.query(Announcement).order_by(Announcement.created_at.desc()).all()

@router.post("/events", response_model=EventResponse)
def create_event(
    event_in: EventCreate,
    current_user: User = Depends(RoleChecker(["tpo", "admin"])),
    db: Session = Depends(get_db)
):
    db_event = Event(
        title=event_in.title,
        description=event_in.description,
        event_date=event_in.event_date,
        category=event_in.category,
        location=event_in.location
    )
    db.add(db_event)
    db.commit()
    db.refresh(db_event)
    
    # Log activity
    log = ActivityLog(
        user_id=current_user.id,
        action="Created Event",
        details=f"Title: {event_in.title}"
    )
    db.add(log)
    db.commit()
    
    return db_event

@router.get("/events", response_model=List[EventResponse])
def get_events(db: Session = Depends(get_db)):
    return db.query(Event).order_by(Event.event_date.asc()).all()

@router.post("/faqs", response_model=FAQResponse)
def create_faq(
    question: str,
    answer: str,
    category: str,
    current_user: User = Depends(RoleChecker(["tpo", "admin"])),
    db: Session = Depends(get_db)
):
    db_faq = FAQ(question=question, answer=answer, category=category)
    db.add(db_faq)
    db.commit()
    db.refresh(db_faq)
    
    return db_faq

@router.get("/faqs", response_model=List[FAQResponse])
def get_faqs(db: Session = Depends(get_db)):
    return db.query(FAQ).all()

# ----------------- AUDIT & ACTIVITY LOGS -----------------
@router.get("/audit-logs", response_model=List[AuditLogResponse])
def get_audit_logs(
    current_user: User = Depends(RoleChecker(["tpo", "admin"])),
    db: Session = Depends(get_db)
):
    return db.query(AuditLog).order_by(AuditLog.time.desc()).all()

@router.get("/activity-logs", response_model=List[ActivityLogResponse])
def get_activity_logs(
    current_user: User = Depends(RoleChecker(["tpo", "admin"])),
    db: Session = Depends(get_db)
):
    return db.query(ActivityLog).order_by(ActivityLog.time.desc()).all()
