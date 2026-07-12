import os
import sys
from datetime import datetime
sys.path.append(".")

from app.database import SessionLocal
from app.models.models import User, Student, File, Resume, Certificate
from app.api.students import calculate_readiness

def restore_data():
    db = SessionLocal()
    try:
        email = "23951a0551@iare.ac.in"
        user = db.query(User).filter(User.email == email).first()
        if not user:
            print("Owner user not found. Run create_owner_student.py first.")
            return

        student_id = user.id
        print(f"Found owner user ID: {student_id}")

        # Remove any existing file/resume/certificate mappings for this student to prevent duplicates
        db.query(Resume).filter(Resume.student_id == student_id).delete()
        db.query(Certificate).filter(Certificate.student_id == student_id).delete()
        db.query(File).filter(File.uploaded_by_user_id == student_id).delete()
        db.commit()

        # Search for owner's files in the uploads folder
        uploads_dir = "./uploads"
        if not os.path.exists(uploads_dir):
            print("Uploads folder not found.")
            return

        files = os.listdir(uploads_dir)
        owner_resumes = [f for f in files if f.startswith("resume_9_") and f.endswith(".pdf")]
        owner_certs = [f for f in files if f.startswith("cert_9_") and f.endswith(".pdf")]

        print(f"Found resumes: {owner_resumes}")
        print(f"Found certificates: {owner_certs}")

        # 1. Restore Resume
        if owner_resumes:
            # We restore the latest one if multiple
            resume_name = owner_resumes[-1]
            file_path = f"/uploads/{resume_name}"
            full_path = os.path.join(uploads_dir, resume_name)
            size = os.path.getsize(full_path) if os.path.exists(full_path) else 1024

            # Create File record
            db_file = File(
                name=resume_name,
                path=file_path,
                type="pdf",
                size_bytes=size,
                uploaded_by_user_id=student_id,
                created_at=datetime.utcnow()
            )
            db.add(db_file)
            db.commit()
            db.refresh(db_file)

            # Create Resume record
            db_resume = Resume(
                student_id=student_id,
                file_id=db_file.id,
                title="Restored Primary Resume",
                version=1,
                is_primary=True,
                created_at=datetime.utcnow()
            )
            db.add(db_resume)
            db.commit()
            print(f"Restored resume file {resume_name} as primary resume.")

        # 2. Restore Certificates
        cert_names = [
            "AWS Cloud Practitioner",
            "Google Data Analytics",
            "Meta Front-End Developer",
            "Oracle Certified Java Associate",
            "HashiCorp Terraform Associate",
            "Azure Fundamentals"
        ]

        for i, cert_file in enumerate(owner_certs):
            file_path = f"/uploads/{cert_file}"
            full_path = os.path.join(uploads_dir, cert_file)
            size = os.path.getsize(full_path) if os.path.exists(full_path) else 1024

            # Create File record
            db_file = File(
                name=cert_file,
                path=file_path,
                type="pdf",
                size_bytes=size,
                uploaded_by_user_id=student_id,
                created_at=datetime.utcnow()
            )
            db.add(db_file)
            db.commit()
            db.refresh(db_file)

            # Assign a title from names or fallback
            title = cert_names[i] if i < len(cert_names) else f"Restored Certificate {i+1}"
            issuer = "Online Verification Authority"

            # Create Certificate record
            db_cert = Certificate(
                student_id=student_id,
                file_id=db_file.id,
                title=title,
                issuer=issuer,
                issue_date=datetime.utcnow(),
                created_at=datetime.utcnow()
            )
            db.add(db_cert)
            db.commit()
            print(f"Restored certificate file {cert_file} as '{title}'.")

        # 3. Update Readiness Score
        student = db.query(Student).filter(Student.user_id == student_id).first()
        if student:
            readiness = calculate_readiness(student, db)
            print(f"Recalculated Readiness Score: {readiness['score']}")

    except Exception as e:
        db.rollback()
        print("Error restoring data:", e)
    finally:
        db.close()

if __name__ == "__main__":
    restore_data()
