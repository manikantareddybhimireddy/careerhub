from supabase import create_client, Client
from app.core.config import settings

# Initialize Supabase client if key is provided
supabase_client: Client = None
if settings.SUPABASE_URL and settings.SUPABASE_SERVICE_ROLE_KEY:
    try:
        supabase_client = create_client(settings.SUPABASE_URL, settings.SUPABASE_SERVICE_ROLE_KEY)
    except Exception as e:
        print("Failed to initialize Supabase client:", e)

def ensure_buckets_exist():
    """Ensure the standard storage buckets exist in Supabase."""
    if not supabase_client:
        return

    buckets = [
        {"name": "profile-photos", "public": True},
        {"name": "resumes", "public": False},
        {"name": "certificates", "public": False}
    ]

    for b in buckets:
        try:
            # Check if bucket exists by trying to retrieve it
            supabase_client.storage.get_bucket(b["name"])
        except Exception:
            try:
                # If not, create it
                supabase_client.storage.create_bucket(b["name"], options={"public": b["public"]})
                print(f"Created Supabase bucket: {b['name']} (Public: {b['public']})")
            except Exception as e:
                print(f"Error creating bucket {b['name']}: {e}")

def upload_file(bucket_name: str, file_path: str, file_bytes: bytes, content_type: str) -> str:
    """Uploads file bytes directly to Supabase Storage and returns the path/key."""
    import os
    if not supabase_client:
        # Fallback: save to local uploads directory structure
        local_dir = os.path.join(".", "uploads", bucket_name)
        os.makedirs(local_dir, exist_ok=True)
        local_file_path = os.path.join(local_dir, file_path)
        with open(local_file_path, "wb") as f:
            f.write(file_bytes)
        return f"{bucket_name}/{file_path}"

    # Upload file
    supabase_client.storage.from_(bucket_name).upload(
        path=file_path,
        file=file_bytes,
        file_options={"content-type": content_type, "x-upsert": "true"}
    )
    return f"{bucket_name}/{file_path}"

def get_file_url(bucket_name: str, file_path: str) -> str:
    """Generates a public URL for public buckets, or a signed URL for private buckets."""
    if not supabase_client:
        return f"/uploads/{file_path}" # Fallback to local uploads path if Supabase is unconfigured

    # Strip bucket name prefix if present
    clean_path = file_path
    if "/" in file_path:
        parts = file_path.split("/", 1)
        if parts[0] == bucket_name:
            clean_path = parts[1]

    try:
        if bucket_name == "profile-photos":
            # Public URL
            return supabase_client.storage.from_(bucket_name).get_public_url(clean_path)
        else:
            # Private bucket: generate signed URL (valid for 1 hour)
            res = supabase_client.storage.from_(bucket_name).create_signed_url(clean_path, 3600)
            return res.get("signedURL", "")
    except Exception as e:
        print(f"Error generating URL for {file_path}: {e}")
        return f"/uploads/{clean_path}"
