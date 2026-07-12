import sys
from datetime import datetime, timedelta

# Adjust path to import app modules correctly
sys.path.append(".")

from app.database import engine, SessionLocal, Base
from app.core.security import get_password_hash
from app.models.models import (
    Role, Department, User, Student, Company, Recruiter, TPO, Faculty, Skill,
    Announcement, Event, FAQ, PlacementDrive, Job, File, Resume, Certificate,
    Application, Interview, Internship, WeeklyLog
)

def seed_db():
    print("Seeding database...")
    db = SessionLocal()
    
    # 1. Create Tables
    Base.metadata.create_all(bind=engine)
    
    # 2. Add Roles if not present
    roles = ["admin", "tpo", "faculty_mentor", "recruiter", "student"]
    role_objs = {}
    for r in roles:
        role_obj = db.query(Role).filter(Role.name == r).first()
        if not role_obj:
            role_obj = Role(name=r)
            db.add(role_obj)
            db.commit()
            db.refresh(role_obj)
        role_objs[r] = role_obj
        
    # 3. Add Departments if not present
    depts = [
        {"name": "Computer Science & Engineering", "code": "CSE"},
        {"name": "Electronics & Communication Engineering", "code": "ECE"},
        {"name": "Information Technology", "code": "IT"},
        {"name": "Mechanical Engineering", "code": "ME"}
    ]
    dept_objs = {}
    for d in depts:
        dept_obj = db.query(Department).filter(Department.code == d["code"]).first()
        if not dept_obj:
            dept_obj = Department(name=d["name"], code=d["code"])
            db.add(dept_obj)
            db.commit()
            db.refresh(dept_obj)
        dept_objs[d["code"]] = dept_obj
        
    # 4. Add Skills if not present
    skills = ["Python", "React", "TypeScript", "SQL", "Java", "DSA", "Node.js", "System Design", "Communication", "C++"]
    skill_objs = {}
    for s in skills:
        skill_obj = db.query(Skill).filter(Skill.name == s).first()
        if not skill_obj:
            skill_obj = Skill(name=s)
            db.add(skill_obj)
            db.commit()
            db.refresh(skill_obj)
        skill_objs[s] = skill_obj
        
    # 5. Create TPO User
    tpo_user = db.query(User).filter(User.email == "tpo@college.edu").first()
    if not tpo_user:
        tpo_user = User(
            email="tpo@college.edu",
            hashed_password=get_password_hash("password123"),
            role_id=role_objs["tpo"].id,
            name="Dr. Rajesh Kumar",
            is_verified=True
        )
        db.add(tpo_user)
        db.commit()
        db.refresh(tpo_user)
        
        tpo_profile = TPO(user_id=tpo_user.id, department_id=dept_objs["CSE"].id)
        db.add(tpo_profile)
        db.commit()

    # 6. Create Faculty Mentor User
    faculty_user = db.query(User).filter(User.email == "faculty@college.edu").first()
    if not faculty_user:
        faculty_user = User(
            email="faculty@college.edu",
            hashed_password=get_password_hash("password123"),
            role_id=role_objs["faculty_mentor"].id,
            name="Prof. Amit Sharma",
            is_verified=True
        )
        db.add(faculty_user)
        db.commit()
        db.refresh(faculty_user)
        
        faculty_profile = Faculty(
            user_id=faculty_user.id,
            department_id=dept_objs["CSE"].id,
            designation="Associate Professor"
        )
        db.add(faculty_profile)
        db.commit()

    # 7. Create Recruiter User & Companies
    # Approved Company
    techcorp = db.query(Company).filter(Company.name == "TechCorp Technologies").first()
    if not techcorp:
        techcorp = Company(
            name="TechCorp Technologies",
            industry="Software",
            website="https://techcorp.com",
            description="Leading AI and software development enterprise building global cloud architectures.",
            logo_url="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=60",
            reg_number="REG2026TECH101",
            official_email="hiring@techcorp.com",
            status="Approved"
        )
        db.add(techcorp)
        db.commit()
        db.refresh(techcorp)

    # Pending Company for workflow testing
    pendingcorp = db.query(Company).filter(Company.name == "InnovateSoft Ltd").first()
    if not pendingcorp:
        pendingcorp = Company(
            name="InnovateSoft Ltd",
            industry="IT Services",
            website="https://innovatesoft.io",
            description="Niche consulting company specializing in Web3 solutions.",
            logo_url="https://images.unsplash.com/photo-1572021335469-31706a17aaef?w=150&auto=format&fit=crop&q=60",
            reg_number="REG2026INNO202",
            official_email="careers@innovatesoft.io",
            status="Pending"
        )
        db.add(pendingcorp)
        db.commit()
        
    recruiter_user = db.query(User).filter(User.email == "recruiter@techcorp.com").first()
    if not recruiter_user:
        recruiter_user = User(
            email="recruiter@techcorp.com",
            hashed_password=get_password_hash("password123"),
            role_id=role_objs["recruiter"].id,
            name="Sarah Jenkins",
            is_verified=True
        )
        db.add(recruiter_user)
        db.commit()
        db.refresh(recruiter_user)
        
        recruiter_profile = Recruiter(
            user_id=recruiter_user.id,
            company_id=techcorp.id,
            designation="Senior Talent Acquisition"
        )
        db.add(recruiter_profile)
        db.commit()

    # 8. Create Student Users (CSE Department)
    # Student A: High CGPA, complete profile
    student_a_user = db.query(User).filter(User.email == "student_a@college.edu").first()
    if not student_a_user:
        student_a_user = User(
            email="student_a@college.edu",
            hashed_password=get_password_hash("password123"),
            role_id=role_objs["student"].id,
            name="Rohan Verma",
            is_verified=True
        )
        db.add(student_a_user)
        db.commit()
        db.refresh(student_a_user)
        
        student_a_profile = Student(
            user_id=student_a_user.id,
            cgpa=9.1,
            department_id=dept_objs["CSE"].id,
            roll_number="CSE-2023-042",
            graduation_year=2027,
            status="unplaced",
            dsa_score=85,
            communication_score=78,
            projects_score=90
        )
        # Link skills
        student_a_profile.skills.append(skill_objs["Python"])
        student_a_profile.skills.append(skill_objs["React"])
        student_a_profile.skills.append(skill_objs["TypeScript"])
        student_a_profile.skills.append(skill_objs["SQL"])
        student_a_profile.skills.append(skill_objs["DSA"])
        
        db.add(student_a_profile)
        db.commit()
        
        # Add a dummy file and link as primary resume
        file_res = File(
            name="Rohan_Verma_Resume_SDE.pdf",
            path="/files/rohan_resume_sde.pdf",
            type="pdf",
            size_bytes=102400,
            uploaded_by_user_id=student_a_user.id
        )
        db.add(file_res)
        db.commit()
        db.refresh(file_res)
        
        resume = Resume(
            student_id=student_a_user.id,
            file_id=file_res.id,
            title="SDE Core Resume",
            version=1,
            is_primary=True
        )
        db.add(resume)
        db.commit()

    # Student B: Medium CGPA, minimal profile
    student_b_user = db.query(User).filter(User.email == "student_b@college.edu").first()
    if not student_b_user:
        student_b_user = User(
            email="student_b@college.edu",
            hashed_password=get_password_hash("password123"),
            role_id=role_objs["student"].id,
            name="Neha Sen",
            is_verified=True
        )
        db.add(student_b_user)
        db.commit()
        db.refresh(student_b_user)
        
        student_b_profile = Student(
            user_id=student_b_user.id,
            cgpa=7.2,
            department_id=dept_objs["CSE"].id,
            roll_number="CSE-2023-089",
            graduation_year=2027,
            status="unplaced",
            dsa_score=50,
            communication_score=60,
            projects_score=40
        )
        student_b_profile.skills.append(skill_objs["Java"])
        student_b_profile.skills.append(skill_objs["Communication"])
        
        db.add(student_b_profile)
        db.commit()

    # 9. Create a Placement Drive
    drive = db.query(PlacementDrive).filter(PlacementDrive.title == "TechCorp SDE Drive 2026").first()
    if not drive:
        drive = PlacementDrive(
            company_id=techcorp.id,
            title="TechCorp SDE Drive 2026",
            description="Annual campus recruitment drive for software development engineers and interns.",
            registration_deadline=datetime.utcnow() + timedelta(days=10),
            drive_date=datetime.utcnow() + timedelta(days=15),
            venue="Main Seminar Hall & CSE Labs",
            status="Upcoming"
        )
        db.add(drive)
        db.commit()
        db.refresh(drive)
        
        # Add Jobs to Drive
        job1 = Job(
            drive_id=drive.id,
            title="Software Development Engineer Intern",
            description="Work with cloud computing technologies to build scalable backends.",
            requirements="Proficient in Python/Node.js, SQL, DSA knowledge, Git.",
            package_lpa=12.5,
            location="Bangalore (Hybrid)",
            job_type="internship",
            eligibility_cgpa=8.0,
            status="Active"
        )
        job2 = Job(
            drive_id=drive.id,
            title="Systems Engineer Intern",
            description="Deploy and maintain IT infrastructure configurations.",
            requirements="Familiarity with networks, scripting, Linux tools.",
            package_lpa=6.5,
            location="Noida (On-site)",
            job_type="internship",
            eligibility_cgpa=7.0,
            status="Active"
        )
        db.add(job1)
        db.add(job2)
        db.commit()

    # 10. Announcements, FAQs, Events
    ann = db.query(Announcement).filter(Announcement.title == "TechCorp Campus Drive Open").first()
    if not ann:
        ann = Announcement(
            tpo_id=tpo_user.id,
            title="TechCorp Campus Drive Open",
            content="Registrations are now open for the TechCorp SDE Drive 2026. The cutoff criteria is CGPA >= 8.0 for SDE and >= 7.0 for Systems Engineer roles. Apply before the deadline.",
            category="placement"
        )
        db.add(ann)
        db.commit()

    event = db.query(Event).filter(Event.title == "Resume Building Workshop").first()
    if not event:
        event = Event(
            title="Resume Building Workshop",
            description="Learn how to structure SDE and IT resumes to clear placement screening rounds.",
            event_date=datetime.utcnow() + timedelta(days=3),
            category="general",
            location="Room 302, Block A"
        )
        db.add(event)
        db.commit()

    faq = db.query(FAQ).filter(FAQ.question == "What is the criteria to request a resume re-evaluation?").first()
    if not faq:
        faq = FAQ(
            question="What is the criteria to request a resume re-evaluation?",
            answer="You can upload an updated version of your resume through the resume manager, and mark it as primary. TPO reviews happen weekly.",
            category="General"
        )
        db.add(faq)
        db.commit()

    # 11. Create dummy accepted Application, Internship, and WeeklyLogs for Student A
    student_a_user = db.query(User).filter(User.email == "student_a@college.edu").first()
    faculty_user = db.query(User).filter(User.email == "faculty@college.edu").first()
    techcorp = db.query(Company).filter(Company.name == "TechCorp Technologies").first()
    job1 = db.query(Job).filter(Job.title == "Software Development Engineer Intern").first()
    
    if student_a_user and faculty_user and techcorp and job1:
        # Check if student has a resume
        resume = db.query(Resume).filter(Resume.student_id == student_a_user.id).first()
        if resume:
            # Check if application already exists
            app = db.query(Application).filter(Application.student_id == student_a_user.id).first()
            if not app:
                app = Application(
                    student_id=student_a_user.id,
                    job_id=job1.id,
                    resume_id=resume.id,
                    status="Joined"
                )
                db.add(app)
                db.commit()
                db.refresh(app)
            
            # Check if internship already exists
            internship = db.query(Internship).filter(Internship.student_id == student_a_user.id).first()
            if not internship:
                internship = Internship(
                    application_id=app.id,
                    student_id=student_a_user.id,
                    company_id=techcorp.id,
                    mentor_id=faculty_user.id,
                    start_date=datetime.utcnow() - timedelta(days=30),
                    status="Active"
                )
                db.add(internship)
                db.commit()
                db.refresh(internship)
                
            # Check if weekly logs already exist
            log1 = db.query(WeeklyLog).filter(WeeklyLog.internship_id == internship.id, WeeklyLog.week_number == 1).first()
            if not log1:
                log1 = WeeklyLog(
                    internship_id=internship.id,
                    week_number=1,
                    tasks_done="Setup development environment, learned project structure, built landing page template.",
                    problems_faced="Node.js configuration version conflicts resolved.",
                    skills_learned="Vite, React, Tailwind CSS",
                    hours_worked=40,
                    status="Approved",
                    comment="Excellent work on setting up the codebase.",
                    grade="A+"
                )
                db.add(log1)
                
            log2 = db.query(WeeklyLog).filter(WeeklyLog.internship_id == internship.id, WeeklyLog.week_number == 2).first()
            if not log2:
                log2 = WeeklyLog(
                    internship_id=internship.id,
                    week_number=2,
                    tasks_done="Built authentication system, login screens, database model structures, and API connections.",
                    problems_faced="CORS connection policies checked.",
                    skills_learned="FastAPI, JWT, CORS",
                    hours_worked=40,
                    status="Pending"
                )
                db.add(log2)
            db.commit()

    db.close()
    print("Database seeding completed successfully.")

if __name__ == "__main__":
    seed_db()
