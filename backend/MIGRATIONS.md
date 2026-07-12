# Database Migration Guide (Alembic & PostgreSQL)

This document outlines the strict database versioning and schema migration workflows for CareerHub. To prevent data loss in production, **never recreate or drop the database**.

---

## 🚫 Safe Database Rules

1. **NO Drops or Re-seeding in Production**:
   * Do not use `Base.metadata.drop_all()` or drop tables manually.
   * Do not clear production data tables.
2. **Preserve User Data**:
   * Ensure any schema changes (e.g., adding nullable columns, default values, or mapping tables) support backward compatibility.
   * Always write migration scripts that preserve existing row data.

---

## 🔄 Schema Migration Workflow

When modifying database tables or schemas, follow this workflow:

### 1. Update SQLAlchemy Models
Modify columns, indexes, or relationships inside:
* [models.py](file:///C:/Users/manik/.gemini/antigravity/scratch/careerhub/backend/app/models/models.py)

### 2. Generate a Migration Script
Alembic will automatically inspect the differences between your code models and the active Supabase PostgreSQL database schema. Generate the revision file:
```bash
alembic revision --autogenerate -m "Describe your schema change (e.g., add_bio_to_students)"
```
Review the generated file inside `alembic/versions/` to verify it maps the correct database changes.

### 3. Apply the Migration
Run the upgrade command to provision the new schema columns on Supabase:
```bash
alembic upgrade head
```

---

## 🛠️ Diagnostics & Helpful Commands

* **Check Current Database Revision**:
  ```bash
  alembic current
  ```
* **View Migration History**:
  ```bash
  alembic history --verbose
  ```
* **Rollback Last Migration**:
  ```bash
  alembic downgrade -1
  ```
