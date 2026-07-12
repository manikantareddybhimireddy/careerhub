import os
import sys
import unittest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# Setup path to import backend modules
sys.path.append(".")

from app.database import Base, get_db
from app.main import app
from app.core.security import get_password_hash
from app.models.models import Role, Department, User, Student, Company, Recruiter, TPO, Faculty, Skill, PlacementDrive, Job, Application, WeeklyLog

# Temporary SQLite file database for testing
TEST_DATABASE_URL = "sqlite:///./test.db"
engine = create_engine(TEST_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Override database dependency in FastAPI app
def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()

app.dependency_overrides[get_db] = override_get_db

class CareerHubFlowTestCase(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        # Create tables and seed roles / departments
        Base.metadata.create_all(bind=engine)
        db = TestingSessionLocal()
        
        # Seed Roles
        roles = ["admin", "tpo", "faculty_mentor", "recruiter", "student"]
        for r in roles:
            if not db.query(Role).filter(Role.name == r).first():
                db.add(Role(name=r))
        
        # Seed Departments
        depts = [("Computer Science & Engineering", "CSE"), ("Electronics & Communication", "ECE")]
        for name, code in depts:
            if not db.query(Department).filter(Department.code == code).first():
                db.add(Department(name=name, code=code))
                
        db.commit()
        db.close()
        cls.client = TestClient(app)
        
    @classmethod
    def tearDownClass(cls):
        # Clean up database tables and file
        Base.metadata.drop_all(bind=engine)
        engine.dispose()
        if os.path.exists("./test.db"):
            os.remove("./test.db")
            
    def test_01_register_student(self):
        # Register student user
        payload = {
            "email": "test_student@college.edu",
            "password": "testpassword",
            "role_id": 5, # Student role
            "name": "Alex Mercer"
        }
        response = self.client.post("/api/auth/register", json=payload)
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["email"], "test_student@college.edu")
        self.assertEqual(data["name"], "Alex Mercer")
        
    def test_02_login_student(self):
        # Login student user
        form_data = {
            "username": "test_student@college.edu",
            "password": "testpassword"
        }
        response = self.client.post("/api/auth/login", data=form_data)
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIn("access_token", data)
        self.assertIn("refresh_token", data)
        self.assertEqual(data["token_type"], "bearer")
        
    def test_03_recruiter_and_tpo_company_workflow(self):
        # 1. Register TPO
        db = TestingSessionLocal()
        tpo_role = db.query(Role).filter(Role.name == "tpo").first()
        tpo_dept = db.query(Department).filter(Department.code == "CSE").first()
        tpo_user = User(
            email="tpo_test@college.edu",
            hashed_password=get_password_hash("tpopassword"),
            role_id=tpo_role.id,
            name="Test TPO Officer",
            is_verified=True
        )
        db.add(tpo_user)
        db.commit()
        tpo_profile = TPO(user_id=tpo_user.id, department_id=tpo_dept.id)
        db.add(tpo_profile)
        db.commit()
        db.close()
        
        # Login TPO
        tpo_login = self.client.post("/api/auth/login", data={"username": "tpo_test@college.edu", "password": "tpopassword"})
        tpo_token = tpo_login.json()["access_token"]
        headers_tpo = {"Authorization": f"Bearer {tpo_token}"}
        
        # 2. Register Recruiter and Company (starts in Pending status)
        db = TestingSessionLocal()
        rec_role = db.query(Role).filter(Role.name == "recruiter").first()
        rec_user = User(
            email="rec_test@amazon.com",
            hashed_password=get_password_hash("recpassword"),
            role_id=rec_role.id,
            name="Amazon HR Head",
            is_verified=False
        )
        db.add(rec_user)
        db.commit()
        rec_profile = Recruiter(user_id=rec_user.id, company_id=1, designation="TA Manager")
        # To avoid ForeignKey constraint issues before company creation, let's defer recruiter link
        db.close()
        
        rec_login = self.client.post("/api/auth/login", data={"username": "rec_test@amazon.com", "password": "recpassword"})
        rec_token = rec_login.json()["access_token"]
        headers_rec = {"Authorization": f"Bearer {rec_token}"}
        
        # Post company from Recruiter account
        company_payload = {
            "name": "Amazon Corp",
            "industry": "E-Commerce",
            "website": "https://amazon.com",
            "description": "Tech giant",
            "reg_number": "REG-AMZ-882",
            "official_email": "jobs@amazon.com"
        }
        res_comp = self.client.post("/api/company/", json=company_payload, headers=headers_rec)
        # Wait, the endpoint is registered as /api/companies/ not /api/company/? Let's check main.py prefix:
        # app.include_router(companies_router, prefix=f"{settings.API_V1_STR}/companies", tags=["companies"])
        # Yes! The prefix is "/api/companies". So let's request "/api/companies/" instead of "/api/company/".
        res_comp = self.client.post("/api/companies/", json=company_payload, headers=headers_rec)
        self.assertEqual(res_comp.status_code, 200)
        comp_id = res_comp.json()["id"]
        self.assertEqual(res_comp.json()["status"], "Pending")
        
        # 3. TPO Approves Company
        res_approve = self.client.put(f"/api/companies/{comp_id}", json={"status": "Approved"}, headers=headers_tpo)
        self.assertEqual(res_approve.status_code, 200)
        self.assertEqual(res_approve.json()["status"], "Approved")

if __name__ == "__main__":
    unittest.main()
