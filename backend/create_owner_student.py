import sys
sys.path.append(".")

from app.database import SessionLocal
from app.core.security import get_password_hash
from app.models.models import User, Student, Role, Department

def create_owner():
    db = SessionLocal()
    try:
        # Check if user already exists
        email = "23951a0551@iare.ac.in"
        user = db.query(User).filter(User.email == email).first()
        if user:
            print(f"User {email} already exists.")
            return
        
        # Get Student Role
        student_role = db.query(Role).filter(Role.name == "student").first()
        if not student_role:
            print("Student role not found in DB.")
            return
            
        # Get CSE Department
        dept = db.query(Department).filter(Department.code == "CSE").first()
        if not dept:
            print("CSE Department not found in DB.")
            return

        # Create User
        new_user = User(
            email=email,
            hashed_password=get_password_hash("password123"),
            role_id=student_role.id,
            name="Owner Student",
            is_verified=True
        )
        db.add(new_user)
        db.commit()
        db.refresh(new_user)
        print(f"Created User: {new_user.email} (ID: {new_user.id})")

        # Create Student Profile
        new_student = Student(
            user_id=new_user.id,
            cgpa=8.5,
            department_id=dept.id,
            roll_number="23951A0551",
            graduation_year=2027,
            status="unplaced"
        )
        db.add(new_student)
        db.commit()
        print("Created Student Profile successfully.")
    except Exception as e:
        db.rollback()
        print("Error creating user:", e)
    finally:
        db.close()

if __name__ == "__main__":
    create_owner()
