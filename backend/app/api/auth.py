from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from typing import Any
from jose import jwt

from app.database import get_db
from app.core.config import settings
from app.core.security import (
    get_password_hash,
    verify_password,
    create_access_token,
    create_refresh_token,
    get_current_user
)
from app.models.models import (
    User, Role, RefreshToken, Student, Recruiter, TPO, Faculty, Company, AuditLog, ActivityLog
)
from app.schemas.schemas import UserCreate, UserResponse, Token

router = APIRouter()

@router.post("/register", response_model=UserResponse)
def register(user_in: UserCreate, db: Session = Depends(get_db)) -> Any:
    # 1. Check if user already exists
    user = db.query(User).filter(User.email == user_in.email).first()
    if user:
        raise HTTPException(
            status_code=400,
            detail="The user with this email already exists in the system.",
        )
    
    # 2. Get role
    role = db.query(Role).filter(Role.id == user_in.role_id).first()
    if not role:
        raise HTTPException(
            status_code=400,
            detail="Invalid role selected.",
        )
    
    # 3. Create user
    db_user = User(
        email=user_in.email,
        hashed_password=get_password_hash(user_in.password),
        role_id=user_in.role_id,
        name=user_in.name,
        is_verified=True if role.name in ["admin", "tpo"] else False # Auto-verify admin & TPO
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    
    # 4. Create sub-role records
    # By default, we will seed initial profiles with default values.
    if role.name == "student":
        # Create student profile with default dummy roll # and cgpa
        # These can be updated later on profile completion
        roll_num = f"ROLL-{db_user.id}-{int(datetime.utcnow().timestamp())}"
        student = Student(
            user_id=db_user.id,
            cgpa=0.0,
            department_id=1,  # Default to department 1 (CSE/Generic)
            roll_number=roll_num,
            graduation_year=datetime.utcnow().year + 2,
            status="unplaced"
        )
        db.add(student)
        db.commit()
    
    # Log activity
    log = ActivityLog(user_id=db_user.id, action="User registered", details=f"Registered as role: {role.name}")
    db.add(log)
    db.commit()
    
    return db_user

@router.post("/login", response_model=Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)) -> Any:
    # 1. Retrieve user
    user = db.query(User).filter(User.email == form_data.username).first()
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Incorrect email or password"
        )
    
    # 2. Issue tokens
    role_name = user.role.name
    access_token = create_access_token(subject=user.id, role=role_name)
    refresh_token_str = create_refresh_token(subject=user.id)
    
    # Store refresh token in DB
    db_refresh = RefreshToken(
        user_id=user.id,
        token=refresh_token_str,
        expires_at=datetime.utcnow() + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    )
    db.add(db_refresh)
    db.commit()
    
    # Log activity
    log = ActivityLog(user_id=user.id, action="User logged in", details="Successful login")
    db.add(log)
    db.commit()
    
    return {
        "access_token": access_token,
        "refresh_token": refresh_token_str,
        "token_type": "bearer"
    }

@router.post("/refresh", response_model=Token)
def refresh_token(refresh_token: str, db: Session = Depends(get_db)) -> Any:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate refresh token"
    )
    try:
        payload = jwt.decode(refresh_token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        user_id: str = payload.get("sub")
        token_type: str = payload.get("type")
        if user_id is None or token_type != "refresh":
            raise credentials_exception
    except jwt.JWTError:
        raise credentials_exception
    
    # Verify in DB
    db_token = db.query(RefreshToken).filter(
        RefreshToken.token == refresh_token,
        RefreshToken.user_id == int(user_id)
    ).first()
    if not db_token or db_token.expires_at < datetime.utcnow():
        if db_token:
            db.delete(db_token)
            db.commit()
        raise credentials_exception
        
    user = db.query(User).filter(User.id == int(user_id)).first()
    if not user:
        raise credentials_exception
        
    # Rotate tokens
    role_name = user.role.name
    new_access_token = create_access_token(subject=user.id, role=role_name)
    new_refresh_token_str = create_refresh_token(subject=user.id)
    
    # Update DB
    db_token.token = new_refresh_token_str
    db_token.expires_at = datetime.utcnow() + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    db.commit()
    
    return {
        "access_token": new_access_token,
        "refresh_token": new_refresh_token_str,
        "token_type": "bearer"
    }

@router.post("/logout")
def logout(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)) -> Any:
    # Delete refresh tokens
    db.query(RefreshToken).filter(RefreshToken.user_id == current_user.id).delete()
    db.commit()
    
    # Log activity
    log = ActivityLog(user_id=current_user.id, action="User logged out", details="Successful logout")
    db.add(log)
    db.commit()
    
    return {"message": "Successfully logged out"}

@router.get("/me")
def read_user_me(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)) -> Any:
    role_name = current_user.role.name
    res = {
        "id": current_user.id,
        "email": current_user.email,
        "name": current_user.name,
        "role": role_name,
        "is_verified": current_user.is_verified,
        "created_at": current_user.created_at
    }
    
    # Include sub-profile info
    if role_name == "student" and current_user.student:
        s = current_user.student
        res["student_profile"] = {
            "cgpa": s.cgpa,
            "roll_number": s.roll_number,
            "graduation_year": s.graduation_year,
            "department": s.department.name if s.department else "",
            "department_code": s.department.code if s.department else "",
            "status": s.status,
            "dsa_score": s.dsa_score,
            "communication_score": s.communication_score,
            "projects_score": s.projects_score,
            "skills": [sk.name for sk in s.skills],
            "resumes": [{"id": r.id, "title": r.title, "version": r.version, "is_primary": r.is_primary, "url": r.file.path} for r in s.resumes]
        }
    elif role_name == "recruiter" and current_user.recruiter:
        r = current_user.recruiter
        res["recruiter_profile"] = {
            "designation": r.designation,
            "company": {
                "id": r.company.id,
                "name": r.company.name,
                "industry": r.company.industry,
                "website": r.company.website,
                "status": r.company.status,
                "official_email": r.company.official_email
            }
        }
    elif role_name == "tpo" and current_user.tpo:
        t = current_user.tpo
        res["tpo_profile"] = {
            "department": t.department.name if t.department else ""
        }
    elif role_name == "faculty_mentor" and current_user.faculty:
        f = current_user.faculty
        res["faculty_profile"] = {
            "designation": f.designation,
            "department": f.department.name if f.department else ""
        }
        
    return res

@router.post("/forgot-password")
def forgot_password(email: str, db: Session = Depends(get_db)) -> Any:
    # Simulated password reset
    user = db.query(User).filter(User.email == email).first()
    if not user:
         raise HTTPException(status_code=404, detail="Email not found")
    
    # Simply log it and return success (V1.0 local mock)
    log = ActivityLog(user_id=user.id, action="Forgot Password Triggered", details="Password reset link requested")
    db.add(log)
    db.commit()
    
    return {"message": "A password reset link has been sent to your email (simulated)."}
