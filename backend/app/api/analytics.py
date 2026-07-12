from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import Dict, Any, List
from datetime import datetime

from app.database import get_db
from app.models.models import User, Student, Company, Job, Application, PlacementDrive, Department, Internship
from app.core.security import get_current_user

router = APIRouter()

@router.get("/student/dashboard-metrics")
def get_student_dashboard_metrics(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role.name != "student":
        raise HTTPException(status_code=403, detail="Access denied")
        
    student_id = current_user.id
    
    # Placements and applications stats
    applications = db.query(Application).filter(Application.student_id == student_id).all()
    app_count = len(applications)
    
    offers = [a for a in applications if a.status == "Offer" or a.status == "Joined" or a.status == "Accepted"]
    offer_count = len(offers)
    
    # Next upcoming interview
    from app.models.models import Interview
    next_interview = db.query(Interview).join(Application).filter(
        Application.student_id == student_id,
        Interview.date >= datetime.utcnow(),
        Interview.status == "Scheduled"
    ).order_by(Interview.date.asc()).first()
    
    interview_info = None
    if next_interview:
        interview_info = {
            "id": next_interview.id,
            "company": next_interview.application.job.placement_drive.company.name,
            "role": next_interview.application.job.title,
            "date": next_interview.date.strftime("%Y-%m-%d"),
            "time": next_interview.time,
            "round": next_interview.round_name,
            "meet_link": next_interview.meet_link
        }
        
    # Student details
    student = db.query(Student).filter(Student.user_id == student_id).first()
    
    # Calculate eligibility
    eligible_count = db.query(Job).filter(Job.status == "Active", Job.eligibility_cgpa <= student.cgpa).count() if student else 0
    
    # Calculate actual profile completion
    profile_completion = 0
    if student:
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
        profile_completion = int((len(non_null_fields) / len(fields)) * 100)
        
    # Fetch internship status
    internship = db.query(Internship).filter(Internship.student_id == student_id).first()
    internship_status = internship.status if internship else "No Internship"

    # Fetch active interviews count
    active_interviews_count = db.query(Interview).join(Application).filter(
        Application.student_id == student_id,
        Interview.status == "Scheduled"
    ).count()
    
    return {
        "applications_count": app_count,
        "offers_count": offer_count,
        "eligible_jobs_count": eligible_count,
        "upcoming_interview": interview_info,
        "profile_completion": profile_completion,
        "internship_status": internship_status,
        "active_interviews_count": active_interviews_count
    }

@router.get("/recruiter/dashboard-metrics")
def get_recruiter_dashboard_metrics(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role.name != "recruiter":
        raise HTTPException(status_code=403, detail="Access denied")
        
    company_id = current_user.recruiter.company_id
    
    # Jobs posted by company
    jobs = db.query(Job).join(PlacementDrive).filter(PlacementDrive.company_id == company_id).all()
    job_ids = [j.id for j in jobs]
    
    open_jobs = len([j for j in jobs if j.status == "Active"])
    
    # Applications
    applications_count = db.query(Application).filter(Application.job_id.in_(job_ids)).count() if job_ids else 0
    
    # Offers
    offers_count = db.query(Application).filter(
        Application.job_id.in_(job_ids),
        Application.status.in_(["Offer", "Accepted", "Joined"])
    ).count() if job_ids else 0
    
    offer_ratio = round((offers_count / applications_count) * 100, 1) if applications_count > 0 else 0
    
    # Average CGPA of applicants
    avg_cgpa = db.query(func.avg(Student.cgpa)).join(Application, Application.student_id == Student.user_id).filter(
        Application.job_id.in_(job_ids)
    ).scalar() if job_ids else 0.0
    
    return {
        "open_jobs": open_jobs,
        "total_applications": applications_count,
        "total_offers": offers_count,
        "offer_acceptance_rate": offer_ratio,
        "average_student_cgpa": round(avg_cgpa or 0.0, 2)
    }

@router.get("/tpo/dashboard-metrics")
def get_tpo_dashboard_metrics(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role.name not in ["tpo", "admin"]:
        raise HTTPException(status_code=403, detail="Access denied")
        
    total_students = db.query(Student).count()
    placed_students = db.query(Student).filter(Student.status == "placed").count()
    placement_rate = round((placed_students / total_students) * 100, 1) if total_students > 0 else 0.0
    
    # Package stats (avg, highest)
    highest_pkg = db.query(func.max(Job.package_lpa)).join(Application).filter(Application.status == "Joined").scalar() or 0.0
    avg_pkg = db.query(func.avg(Job.package_lpa)).join(Application).filter(Application.status == "Joined").scalar() or 0.0
    
    # Companies
    companies_count = db.query(Company).filter(Company.status == "Approved").count()
    pending_companies = db.query(Company).filter(Company.status == "Pending").count()
    
    # Drives
    drives_count = db.query(PlacementDrive).count()
    
    # Branch wise placements
    branch_stats = []
    departments = db.query(Department).all()
    for dept in departments:
        dept_total = db.query(Student).filter(Student.department_id == dept.id).count()
        dept_placed = db.query(Student).filter(Student.department_id == dept.id, Student.status == "placed").count()
        branch_stats.append({
            "branch": dept.code,
            "total": dept_total,
            "placed": dept_placed,
            "percentage": round((dept_placed / dept_total) * 100, 1) if dept_total > 0 else 0.0
        })
        
    return {
        "placement_percentage": placement_rate,
        "highest_package_lpa": highest_pkg,
        "average_package_lpa": round(avg_pkg, 1),
        "total_companies": companies_count,
        "pending_companies": pending_companies,
        "total_drives": drives_count,
        "branch_wise_placements": branch_stats
    }
