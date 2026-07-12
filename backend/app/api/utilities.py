from fastapi import APIRouter, Depends, HTTPException, UploadFile, File as FastAPIFile, status
from sqlalchemy.orm import Session
import os
import shutil
from datetime import datetime
from typing import List, Any

from app.database import get_db
from app.models.models import Department, Role, File as ModelFile, User, ActivityLog
from app.schemas.schemas import FileResponse
from app.core.security import get_current_user

router = APIRouter()

UPLOAD_DIR = "./uploads"
if not os.path.exists(UPLOAD_DIR):
    os.makedirs(UPLOAD_DIR)

@router.get("/departments")
def get_departments(db: Session = Depends(get_db)):
    depts = db.query(Department).all()
    return [{"id": d.id, "name": d.name, "code": d.code} for d in depts]

@router.get("/roles")
def get_roles(db: Session = Depends(get_db)):
    roles = db.query(Role).all()
    return [{"id": r.id, "name": r.name} for r in roles]

@router.post("/upload", response_model=FileResponse)
def upload_file(
    file: UploadFile = FastAPIFile(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Save file locally
    file_extension = os.path.splitext(file.filename)[1]
    safe_filename = f"file_{current_user.id}_{int(datetime.utcnow().timestamp())}{file_extension}"
    file_path = os.path.join(UPLOAD_DIR, safe_filename)
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    file_size = os.path.getsize(file_path)
    
    # Create File record
    db_file = ModelFile(
        name=file.filename,
        path=f"/uploads/{safe_filename}",
        type=file_extension.replace(".", ""),
        size_bytes=file_size,
        uploaded_by_user_id=current_user.id
    )
    db.add(db_file)
    db.commit()
    db.refresh(db_file)
    
    # Log activity
    log = ActivityLog(
        user_id=current_user.id,
        action="Uploaded File (Generic)",
        details=f"Uploaded: {file.filename} as safe file: {safe_filename}"
    )
    db.add(log)
    db.commit()
    
    return db_file
