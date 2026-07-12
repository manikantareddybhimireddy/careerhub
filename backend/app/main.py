from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.database import engine, Base

# Import models to ensure they are registered with Base metadata
from app.models.models import (
    Department, Role, User, RefreshToken, Student, Company, Recruiter, TPO, Faculty,
    Skill, File, Resume, Certificate, PlacementDrive, Job, SavedJob, Application,
    Interview, Internship, WeeklyLog, Feedback, ExperiencePost, Announcement, Event, FAQ,
    AuditLog, ActivityLog, Notification
)

# Initialize database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json"
)

from fastapi.staticfiles import StaticFiles
import os
os.makedirs("uploads", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")



# Set up CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all for development. Change to specific frontend domain in production.
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
from app.api.auth import router as auth_router
app.include_router(auth_router, prefix=f"{settings.API_V1_STR}/auth", tags=["auth"])

from app.api.students import router as students_router
app.include_router(students_router, prefix=f"{settings.API_V1_STR}/students", tags=["students"])

from app.api.companies import router as companies_router
app.include_router(companies_router, prefix=f"{settings.API_V1_STR}/companies", tags=["companies"])

from app.api.jobs import router as jobs_router
app.include_router(jobs_router, prefix=f"{settings.API_V1_STR}/jobs", tags=["jobs"])

from app.api.applications import router as applications_router
app.include_router(applications_router, prefix=f"{settings.API_V1_STR}/applications", tags=["applications"])

from app.api.interviews import router as interviews_router
app.include_router(interviews_router, prefix=f"{settings.API_V1_STR}/interviews", tags=["interviews"])

from app.api.internships import router as internships_router
app.include_router(internships_router, prefix=f"{settings.API_V1_STR}/internships", tags=["internships"])

from app.api.tpos import router as tpos_router
app.include_router(tpos_router, prefix=f"{settings.API_V1_STR}/tpos", tags=["tpos"])

from app.api.analytics import router as analytics_router
app.include_router(analytics_router, prefix=f"{settings.API_V1_STR}/analytics", tags=["analytics"])

from app.api.experiences import router as experiences_router
app.include_router(experiences_router, prefix=f"{settings.API_V1_STR}/experiences", tags=["experiences"])

from app.api.notifications import router as notifications_router
app.include_router(notifications_router, prefix=f"{settings.API_V1_STR}/notifications", tags=["notifications"])

from app.api.utilities import router as utilities_router
app.include_router(utilities_router, prefix=f"{settings.API_V1_STR}/utilities", tags=["utilities"])

# Check API health
@app.get("/")
def health_check():
    return {"status": "ok", "project": "CareerHub", "version": "1.0"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
