import sys
from datetime import datetime
sys.path.append(".")

from app.database import SessionLocal
from app.models.models import User, Student, Application, Internship, Job, Faculty

def assign_internship():
    db = SessionLocal()
    try:
        email = "23951a0551@iare.ac.in"
        user = db.query(User).filter(User.email == email).first()
        if not user:
            print("Owner user not found.")
            return

        student_id = user.id
        print(f"Student User ID: {student_id}")

        # Check CSE job
        job = db.query(Job).filter(Job.id == 1).first()
        if not job:
            print("Job ID 1 not found.")
            return
        company_id = job.placement_drive.company_id
        print(f"Linked Job ID: {job.id}, Company ID: {company_id}")

        # Get Mentor ID
        mentor = db.query(Faculty).filter(Faculty.user_id == 2).first()
        if not mentor:
            print("Mentor user ID 2 not found.")
            return
        mentor_id = mentor.user_id
        print(f"Mentor ID: {mentor_id}")

        # Check if Application exists
        app = db.query(Application).filter(Application.student_id == student_id, Application.job_id == job.id).first()
        if not app:
            app = Application(
                student_id=student_id,
                job_id=job.id,
                status="Joined",
                applied_at=datetime.utcnow(),
                updated_at=datetime.utcnow()
            )
            db.add(app)
            db.commit()
            db.refresh(app)
            print(f"Created Application ID: {app.id}")
        else:
            print(f"Application already exists ID: {app.id}")

        # Check if Internship exists
        internship = db.query(Internship).filter(Internship.student_id == student_id).first()
        if not internship:
            internship = Internship(
                application_id=app.id,
                student_id=student_id,
                company_id=company_id,
                mentor_id=mentor_id,
                start_date=datetime.utcnow(),
                status="Active"
            )
            db.add(internship)
            db.commit()
            db.refresh(internship)
            print(f"Created Internship ID: {internship.id}")
        else:
            internship.status = "Active"
            internship.mentor_id = mentor_id
            db.commit()
            print(f"Internship already exists ID: {internship.id}, status set to Active")

        print("Successfully assigned owner student to internship.")
    except Exception as e:
        db.rollback()
        print("Error assigning internship:", e)
    finally:
        db.close()

if __name__ == "__main__":
    assign_internship()
