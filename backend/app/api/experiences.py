from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime
from typing import List, Any, Optional

from app.database import get_db
from app.models.models import User, ExperiencePost, Company, ActivityLog
from app.schemas.schemas import ExperiencePostCreate, ExperiencePostResponse
from app.core.security import get_current_user, RoleChecker

router = APIRouter()

@router.post("/", response_model=ExperiencePostResponse)
def create_experience_post(
    post_in: ExperiencePostCreate,
    current_user: User = Depends(RoleChecker(["student"])),
    db: Session = Depends(get_db)
):
    # Verify company exists
    company = db.query(Company).filter(Company.id == post_in.company_id).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
        
    db_post = ExperiencePost(
        student_id=current_user.id,
        company_id=post_in.company_id,
        role=post_in.role,
        questions=post_in.questions,
        difficulty=post_in.difficulty,
        tips=post_in.tips,
        result=post_in.result
    )
    db.add(db_post)
    db.commit()
    db.refresh(db_post)
    
    # Log activity
    log = ActivityLog(
        user_id=current_user.id,
        action="Submitted Interview Experience",
        details=f"Posted experience ID: {db_post.id} for role: {post_in.role} at {company.name}"
    )
    db.add(log)
    db.commit()
    
    return db_post

@router.get("/", response_model=List[ExperiencePostResponse])
def get_experience_posts(
    company_id: Optional[int] = None,
    role: Optional[str] = None,
    difficulty: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(ExperiencePost)
    if company_id:
        query = query.filter(ExperiencePost.company_id == company_id)
    if role:
        query = query.filter(ExperiencePost.role.ilike(f"%{role}%"))
    if difficulty:
        query = query.filter(ExperiencePost.difficulty == difficulty)
        
    return query.order_by(ExperiencePost.created_at.desc()).all()
