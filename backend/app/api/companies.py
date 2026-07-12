from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime
from typing import List, Any, Optional

from app.database import get_db
from app.models.models import User, Company, Recruiter, AuditLog, ActivityLog
from app.schemas.schemas import CompanyCreate, CompanyResponse, CompanyUpdate
from app.core.security import get_current_user, RoleChecker

router = APIRouter()

@router.post("/", response_model=CompanyResponse)
def register_company(
    company_in: CompanyCreate,
    current_user: User = Depends(RoleChecker(["recruiter", "tpo"])),
    db: Session = Depends(get_db)
):
    # Check if company with same reg_number or name already exists
    existing = db.query(Company).filter(
        (Company.reg_number == company_in.reg_number) | 
        (Company.name == company_in.name) |
        (Company.official_email == company_in.official_email)
    ).first()
    if existing:
        raise HTTPException(
            status_code=400,
            detail="Company name, registration number, or official email already registered."
        )
        
    db_company = Company(
        name=company_in.name,
        industry=company_in.industry,
        website=company_in.website,
        description=company_in.description,
        logo_url=company_in.logo_url,
        reg_number=company_in.reg_number,
        official_email=company_in.official_email,
        status="Pending" # Defaults to Pending for verification flow
    )
    db.add(db_company)
    db.commit()
    db.refresh(db_company)
    
    # If the current user is a recruiter, automatically associate them with this new company
    if current_user.role.name == "recruiter":
        recruiter_profile = db.query(Recruiter).filter(Recruiter.user_id == current_user.id).first()
        if not recruiter_profile:
            recruiter_profile = Recruiter(
                user_id=current_user.id,
                company_id=db_company.id,
                designation="Company HR Admin"
            )
            db.add(recruiter_profile)
        else:
            recruiter_profile.company_id = db_company.id
        db.commit()
        
    # Log activity
    log = ActivityLog(
        user_id=current_user.id,
        action="Company Registered",
        details=f"Registered '{db_company.name}' - Pending Verification"
    )
    db.add(log)
    db.commit()
    
    return db_company

@router.get("/", response_model=List[CompanyResponse])
def get_companies(
    status_filter: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Anyone authenticated can view approved companies. Only TPO / Admin can see pending/all companies
    query = db.query(Company)
    
    if current_user.role.name not in ["tpo", "admin"]:
        # Standard users only see Approved companies
        query = query.filter(Company.status == "Approved")
    elif status_filter:
        query = query.filter(Company.status == status_filter)
        
    return query.all()

@router.get("/{company_id}", response_model=CompanyResponse)
def get_company(
    company_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    company = db.query(Company).filter(Company.id == company_id).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
        
    # Standard user can only see approved companies
    if current_user.role.name not in ["tpo", "admin"] and company.status != "Approved":
        raise HTTPException(
            status_code=403,
            detail="You do not have permission to view this company profile"
        )
        
    return company

@router.put("/{company_id}", response_model=CompanyResponse)
def update_company(
    company_id: int,
    company_in: CompanyUpdate,
    current_user: User = Depends(RoleChecker(["recruiter", "tpo", "admin"])),
    db: Session = Depends(get_db)
):
    company = db.query(Company).filter(Company.id == company_id).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
        
    # Recruiter can only edit their own company
    if current_user.role.name == "recruiter":
        recruiter = db.query(Recruiter).filter(Recruiter.user_id == current_user.id).first()
        if not recruiter or recruiter.company_id != company_id:
            raise HTTPException(
                status_code=403,
                detail="You do not have permission to modify this company's profile"
            )
            
    # Update fields
    if company_in.name is not None:
        company.name = company_in.name
    if company_in.industry is not None:
        company.industry = company_in.industry
    if company_in.website is not None:
        company.website = company_in.website
    if company_in.description is not None:
        company.description = company_in.description
        
    # Only TPO or Admin can change verification status
    if company_in.status is not None:
        if current_user.role.name not in ["tpo", "admin"]:
            raise HTTPException(
                status_code=403,
                detail="Only TPOs and Administrators can verify company status"
            )
        company.status = company_in.status
        
        # Log Audit Trail
        audit = AuditLog(
            user_id=current_user.id,
            action=f"Company status changed to {company_in.status}",
            ip_address=None,
            status=f"Company ID: {company_id}"
        )
        db.add(audit)
        
    db.commit()
    db.refresh(company)
    
    # Log activity
    log = ActivityLog(
        user_id=current_user.id,
        action="Updated Company Details",
        details=f"Modified profile for company ID: {company_id}"
    )
    db.add(log)
    db.commit()
    
    return company
