from fastapi import FastAPI, APIRouter, HTTPException, Request, Response, File, UploadFile, Depends, Header, Query
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
import httpx
import hashlib
import jwt
import base64
import requests
from emergentintegrations.payments.stripe.checkout import StripeCheckout, CheckoutSessionResponse, CheckoutStatusResponse, CheckoutSessionRequest

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Stripe setup
STRIPE_API_KEY = os.environ.get('STRIPE_API_KEY', 'sk_test_emergent')
JWT_SECRET = os.environ.get('JWT_SECRET_KEY', 'layerforge_secret_key_change_in_production')

# Object Storage setup
STORAGE_URL = "https://integrations.emergentagent.com/objstore/api/v1/storage"
EMERGENT_KEY = os.environ.get('EMERGENT_LLM_KEY')
APP_NAME = "layerforge"
storage_key = None

def init_storage():
    global storage_key
    if storage_key:
        return storage_key
    resp = requests.post(f"{STORAGE_URL}/init", json={"emergent_key": EMERGENT_KEY}, timeout=30)
    resp.raise_for_status()
    storage_key = resp.json()["storage_key"]
    return storage_key

def put_object(path: str, data: bytes, content_type: str) -> dict:
    key = init_storage()
    resp = requests.put(
        f"{STORAGE_URL}/objects/{path}",
        headers={"X-Storage-Key": key, "Content-Type": content_type},
        data=data, timeout=120
    )
    resp.raise_for_status()
    return resp.json()

def get_object(path: str):
    key = init_storage()
    resp = requests.get(
        f"{STORAGE_URL}/objects/{path}",
        headers={"X-Storage-Key": key}, timeout=60
    )
    resp.raise_for_status()
    return resp.content, resp.headers.get("Content-Type", "application/octet-stream")

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# =====================
# MODELS
# =====================

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    user_id: str
    email: str
    name: str
    picture: Optional[str] = None
    role: str = "customer"  # customer, creator, admin
    bio: Optional[str] = None
    location: Optional[str] = None
    phone: Optional[str] = None
    website: Optional[str] = None
    
    # Creator-specific fields
    creator_status: Optional[str] = None  # pending, approved, rejected
    specialty: Optional[str] = None
    years_experience: Optional[int] = None
    printer_models: Optional[List[str]] = []
    available_materials: Optional[List[str]] = []
    max_build_volume: Optional[Dict[str, float]] = None
    categories: Optional[List[str]] = []  # functional, artistic, miniatures, prototyping, etc.
    onboarding_completed: Optional[bool] = None
    sample_photos: Optional[List[str]] = []
    
    # Common fields
    background: Optional[str] = None
    intended_use: Optional[str] = None
    favorite_prints: Optional[List[str]] = []
    preferred_printer: Optional[str] = None
    preferred_filament: Optional[str] = None
    preferred_creators: Optional[List[str]] = []
    created_at: datetime

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str
    role: str = "customer"

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class EmergentSessionRequest(BaseModel):
    session_id: str

class PrintJob(BaseModel):
    model_config = ConfigDict(extra="ignore")
    job_id: str
    customer_id: str
    creator_id: str
    description: str
    dimensions: Dict[str, float]
    material: str
    file_url: Optional[str] = None
    status: str = "Pending Review"  # Pending Review, Accepted, Rejected, Awaiting Payment, In Queue, Printing, Shipped, Delivered
    price: float
    payment_status: str = "unpaid"  # unpaid, paid, refunded
    payment_session_id: Optional[str] = None
    photos: List[str] = []
    messages: List[Dict] = []
    rating: Optional[Dict] = None
    creator_response: Optional[str] = None  # Creator's initial response
    created_at: datetime

class PrintJobCreate(BaseModel):
    creator_id: str
    description: str
    dimensions: Dict[str, float]
    material: str
    file_url: Optional[str] = None

class Message(BaseModel):
    job_id: str
    sender_id: str
    sender_role: str
    text: str

class Rating(BaseModel):
    job_id: str
    quality: int
    speed: int
    pricing: int

class PhotoUpload(BaseModel):
    photo_data: str  # base64 encoded
    description: Optional[str] = None

class Creator(BaseModel):
    model_config = ConfigDict(extra="ignore")
    creator_id: str
    name: str
    printers: List[str]
    materials: List[str]
    turnaround_days: int
    ratings: List[Dict]

class PaymentCheckoutRequest(BaseModel):
    job_id: str
    origin_url: str

class CreatorApplication(BaseModel):
    specialty: str
    years_experience: int
    printer_models: List[str]
    available_materials: List[str]
    max_build_volume: Dict[str, float]
    categories: List[str]
    why_creator: str
    sample_work: Optional[str] = None

class CreatorApproval(BaseModel):
    creator_id: str
    action: str  # approve or reject
    admin_notes: Optional[str] = None

class OnboardingData(BaseModel):
    bio: Optional[str] = None
    specialty: Optional[str] = None
    printer_models: Optional[List[str]] = None
    available_materials: Optional[List[str]] = None
    max_build_volume: Optional[Dict[str, float]] = None
    categories: Optional[List[str]] = None
    turnaround_days: Optional[int] = None
    sample_photos: Optional[List[str]] = None

class JobReviewRequest(BaseModel):
    action: str  # accept or reject
    response_message: Optional[str] = None
    adjusted_price: Optional[float] = None

class ProfileUpdate(BaseModel):
    name: Optional[str] = None
    bio: Optional[str] = None
    location: Optional[str] = None
    phone: Optional[str] = None
    website: Optional[str] = None
    specialty: Optional[str] = None
    years_experience: Optional[int] = None
    background: Optional[str] = None
    intended_use: Optional[str] = None
    favorite_prints: Optional[List[str]] = None
    preferred_printer: Optional[str] = None
    preferred_filament: Optional[str] = None
    preferred_creators: Optional[List[str]] = None

# =====================
# AUTH HELPERS
# =====================

def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()

def verify_password(password: str, hashed: str) -> bool:
    return hash_password(password) == hashed

def create_jwt_token(user_id: str, email: str) -> str:
    payload = {
        "user_id": user_id,
        "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(days=7)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm="HS256")

def verify_jwt_token(token: str) -> Optional[Dict]:
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
        return payload
    except jwt.ExpiredSignatureError:
        return None
    except jwt.InvalidTokenError:
        return None

async def get_current_user(request: Request, authorization: Optional[str] = Header(None)) -> Optional[User]:
    """Get current user from session_token cookie or Authorization header"""
    # Try cookie first
    session_token = request.cookies.get("session_token")
    
    # Fallback to Authorization header
    if not session_token and authorization:
        if authorization.startswith("Bearer "):
            session_token = authorization.replace("Bearer ", "")
    
    if not session_token:
        return None
    
    # Check user_sessions collection
    session_doc = await db.user_sessions.find_one({"session_token": session_token}, {"_id": 0})
    if not session_doc:
        return None
    
    # Check expiry
    expires_at = session_doc["expires_at"]
    if isinstance(expires_at, str):
        expires_at = datetime.fromisoformat(expires_at)
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at < datetime.now(timezone.utc):
        return None
    
    # Get user
    user_doc = await db.users.find_one({"user_id": session_doc["user_id"]}, {"_id": 0})
    if not user_doc:
        return None
    
    return User(**user_doc)

async def require_auth(user: Optional[User] = Depends(get_current_user)) -> User:
    if not user:
        raise HTTPException(status_code=401, detail="Authentication required")
    return user

# =====================
# AUTH ROUTES
# =====================

@api_router.post("/auth/register")
async def register(user_data: UserCreate):
    """JWT-based registration"""
    # Check if user exists
    existing = await db.users.find_one({"email": user_data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create user
    user_id = f"user_{uuid.uuid4().hex[:12]}"
    hashed_pw = hash_password(user_data.password)
    
    user_doc = {
        "user_id": user_id,
        "email": user_data.email,
        "name": user_data.name,
        "role": user_data.role,
        "password_hash": hashed_pw,
        "picture": None,
        "bio": None,
        "created_at": datetime.now(timezone.utc)
    }
    
    await db.users.insert_one(user_doc)
    
    # Create session
    session_token = f"jwt_{uuid.uuid4().hex}"
    session_doc = {
        "user_id": user_id,
        "session_token": session_token,
        "expires_at": datetime.now(timezone.utc) + timedelta(days=7),
        "created_at": datetime.now(timezone.utc)
    }
    await db.user_sessions.insert_one(session_doc)
    
    user_doc.pop("password_hash")
    user_doc.pop("_id", None)
    
    return {"user": user_doc, "session_token": session_token}

@api_router.post("/auth/login")
async def login(credentials: UserLogin, response: Response):
    """JWT-based login - returns user's account"""
    # Find user with this email and password
    user_doc = await db.users.find_one({
        "email": credentials.email,
    })
    
    if not user_doc:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not verify_password(credentials.password, user_doc.get("password_hash", "")):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    # Create session
    session_token = f"jwt_{uuid.uuid4().hex}"
    session_doc = {
        "user_id": user_doc["user_id"],
        "session_token": session_token,
        "expires_at": datetime.now(timezone.utc) + timedelta(days=7),
        "created_at": datetime.now(timezone.utc)
    }
    await db.user_sessions.insert_one(session_doc)
    
    # Set cookie
    response.set_cookie(
        key="session_token",
        value=session_token,
        httponly=True,
        secure=True,
        samesite="none",
        max_age=7*24*60*60,
        path="/"
    )
    
    user_doc.pop("password_hash", None)
    user_doc.pop("_id", None)
    
    return {"user": user_doc, "session_token": session_token}

@api_router.post("/auth/session")
async def emergent_auth_session(session_request: EmergentSessionRequest, response: Response):
    """Emergent Google OAuth session exchange"""
    # REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
    
    session_id = session_request.session_id
    
    # Get session data from Emergent
    async with httpx.AsyncClient() as client:
        auth_response = await client.get(
            "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
            headers={"X-Session-ID": session_id}
        )
        
        if auth_response.status_code != 200:
            raise HTTPException(status_code=401, detail="Invalid session")
        
        user_data = auth_response.json()
    
    # Check if user exists
    user_doc = await db.users.find_one({"email": user_data["email"]}, {"_id": 0})
    
    if not user_doc:
        # Create new user as customer
        user_id = f"user_{uuid.uuid4().hex[:12]}"
        user_doc = {
            "user_id": user_id,
            "email": user_data["email"],
            "name": user_data["name"],
            "picture": user_data.get("picture"),
            "role": "customer",
            "bio": None,
            "created_at": datetime.now(timezone.utc)
        }
        await db.users.insert_one(user_doc)
    else:
        # Update existing user data
        user_id = user_doc["user_id"]
        await db.users.update_one(
            {"user_id": user_id},
            {"$set": {
                "name": user_data["name"],
                "picture": user_data.get("picture")
            }}
        )
    
    # Create session
    session_token = user_data.get("session_token", f"emergent_{uuid.uuid4().hex}")
    session_doc = {
        "user_id": user_id,
        "session_token": session_token,
        "expires_at": datetime.now(timezone.utc) + timedelta(days=7),
        "created_at": datetime.now(timezone.utc)
    }
    await db.user_sessions.insert_one(session_doc)
    
    # Set cookie
    response.set_cookie(
        key="session_token",
        value=session_token,
        httponly=True,
        secure=True,
        samesite="none",
        max_age=7*24*60*60,
        path="/"
    )
    
    user_doc = await db.users.find_one({"user_id": user_id}, {"_id": 0, "password_hash": 0})
    
    return {"user": user_doc, "session_token": session_token}

@api_router.get("/auth/me")
async def get_me(user: User = Depends(require_auth)):
    """Get current authenticated user"""
    return user

@api_router.post("/auth/logout")
async def logout(request: Request, response: Response, user: User = Depends(require_auth)):
    """Logout user"""
    session_token = request.cookies.get("session_token")
    if session_token:
        await db.user_sessions.delete_one({"session_token": session_token})
    
    response.delete_cookie(key="session_token", path="/")
    return {"message": "Logged out successfully"}

# =====================
# USER ROUTES
# =====================

@api_router.post("/users/profile-picture")
async def upload_profile_picture(photo: PhotoUpload, user: User = Depends(require_auth)):
    """Upload profile picture (base64)"""
    # In production, you'd upload to S3 or similar
    # For now, store base64 directly
    photo_url = f"data:image/png;base64,{photo.photo_data}"
    
    await db.users.update_one(
        {"user_id": user.user_id},
        {"$set": {"picture": photo_url}}
    )
    
    return {"photo_url": photo_url}

# =====================
# CREATOR ROUTES
# =====================

@api_router.get("/creators")
async def get_creators(
    material: Optional[str] = None,
    rating_min: Optional[float] = None,
    category: Optional[str] = None
):
    """Get all approved creators with optional filters"""
    # Get only approved creators who have completed onboarding
    query = {"role": "creator", "creator_status": "approved", "onboarding_completed": True}
    
    # Apply category and material filters at DB level
    if category:
        query["categories"] = category
    if material:
        query["available_materials"] = material
    
    creators = await db.users.find(query, {"_id": 0, "password_hash": 0}).to_list(100)
    
    if not creators:
        return []
    
    # Batch fetch all jobs for all creators in ONE query
    creator_ids = [c["user_id"] for c in creators]
    all_jobs = await db.print_jobs.find(
        {"creator_id": {"$in": creator_ids}, "status": "Delivered"},
        {"_id": 0, "creator_id": 1, "rating": 1}
    ).to_list(5000)
    
    # Group ratings by creator_id
    ratings_by_creator = {}
    for job in all_jobs:
        cid = job["creator_id"]
        if job.get("rating"):
            ratings_by_creator.setdefault(cid, []).append(job["rating"])
    
    result = []
    for creator in creators:
        cid = creator["user_id"]
        ratings = ratings_by_creator.get(cid, [])
        
        avg_rating = None
        if ratings:
            avg_rating = sum(
                (r["quality"] + r["speed"] + r["pricing"]) / 3 
                for r in ratings
            ) / len(ratings)
        
        if rating_min and (not avg_rating or avg_rating < rating_min):
            continue
        
        creator_data = {
            "creator_id": cid,
            "name": creator["name"],
            "picture": creator.get("picture"),
            "bio": creator.get("bio"),
            "printers": creator.get("printer_models", []),
            "materials": creator.get("available_materials", []),
            "categories": creator.get("categories", []),
            "specialty": creator.get("specialty"),
            "years_experience": creator.get("years_experience"),
            "turnaround_days": creator.get("turnaround_days", 3),
            "sample_photos": creator.get("sample_photos", []),
            "ratings": ratings,
            "avg_rating": avg_rating
        }
        
        result.append(creator_data)
    
    return result

@api_router.get("/creators/search")
async def search_creators(q: str):
    """Search creators by name"""
    creators = await db.users.find(
        {
            "role": "creator",
            "name": {"$regex": q, "$options": "i"}
        },
        {"_id": 0, "password_hash": 0}
    ).to_list(50)
    
    return creators

@api_router.get("/creators/{creator_id}/portfolio")
async def get_creator_portfolio(creator_id: str):
    """Public creator portfolio - no auth required"""
    creator = await db.users.find_one(
        {"user_id": creator_id, "role": "creator", "creator_status": "approved", "onboarding_completed": True},
        {"_id": 0, "password_hash": 0, "why_creator": 0, "admin_notes": 0}
    )
    
    if not creator:
        raise HTTPException(status_code=404, detail="Creator not found")
    
    # Get jobs and calculate ratings
    jobs = await db.print_jobs.find({"creator_id": creator_id}, {"_id": 0}).to_list(1000)
    completed_jobs = [j for j in jobs if j["status"] == "Delivered"]
    ratings = [j.get("rating") for j in completed_jobs if j.get("rating")]
    
    avg_rating = None
    if ratings:
        avg_rating = sum(
            (r["quality"] + r["speed"] + r["pricing"]) / 3
            for r in ratings
        ) / len(ratings)
    
    # Get gallery photos from completed jobs
    gallery_photos = []
    for job in completed_jobs:
        if job.get("photos"):
            for photo in job["photos"]:
                gallery_photos.append({
                    "url": photo,
                    "description": job.get("description", ""),
                    "material": job.get("material", ""),
                })
    
    return {
        "creator_id": creator["user_id"],
        "name": creator.get("name"),
        "picture": creator.get("picture"),
        "bio": creator.get("bio"),
        "specialty": creator.get("specialty"),
        "years_experience": creator.get("years_experience"),
        "printers": creator.get("printer_models", []),
        "materials": creator.get("available_materials", []),
        "categories": creator.get("categories", []),
        "turnaround_days": creator.get("turnaround_days", 3),
        "sample_photos": creator.get("sample_photos", []),
        "location": creator.get("location"),
        "website": creator.get("website"),
        "total_completed": len(completed_jobs),
        "total_ratings": len(ratings),
        "avg_rating": avg_rating,
        "ratings_breakdown": ratings[:10],
        "gallery_photos": gallery_photos[:20],
        "member_since": creator.get("created_at", "").isoformat() if hasattr(creator.get("created_at", ""), "isoformat") else str(creator.get("created_at", "")),
    }

# =====================
# JOB ROUTES
# =====================

@api_router.post("/jobs")
async def create_job(job_data: PrintJobCreate, user: User = Depends(require_auth)):
    """Create a new print job - file optional"""
    # Calculate initial price estimate
    dims = job_data.dimensions
    volume_cm3 = (dims["length"] * dims["width"] * dims["height"]) / 1000
    effective_volume = volume_cm3 * 0.2
    grams_used = effective_volume * 1.24
    material_cost = (grams_used / 1000) * 22
    material_multiplier = 1.6 if job_data.material == "PLA-CF" else 1.0
    price = max(5.0, round(material_cost * 2.0 * material_multiplier + 2.0, 2))
    
    job_id = f"job_{uuid.uuid4().hex[:12]}"
    job_doc = {
        "job_id": job_id,
        "customer_id": user.user_id,
        "creator_id": job_data.creator_id,
        "description": job_data.description,
        "dimensions": job_data.dimensions,
        "material": job_data.material,
        "file_url": job_data.file_url,
        "status": "Pending Review",  # Creator must review first
        "price": price,
        "payment_status": "unpaid",
        "payment_session_id": None,
        "photos": [],
        "messages": [],
        "rating": None,
        "creator_response": None,
        "created_at": datetime.now(timezone.utc)
    }
    
    await db.print_jobs.insert_one(job_doc)
    job_doc.pop("_id")
    
    return job_doc

@api_router.get("/jobs")
async def get_jobs(
    status: Optional[str] = None,
    payment_status: Optional[str] = None,
    user: User = Depends(require_auth)
):
    """Get user's jobs with optional filters"""
    query = {}
    
    # Filter by user role
    if user.role == "customer":
        query["customer_id"] = user.user_id
    elif user.role == "creator":
        query["creator_id"] = user.user_id
    # Admin sees all jobs
    
    # Apply filters
    if status:
        query["status"] = status
    if payment_status:
        query["payment_status"] = payment_status
    
    jobs = await db.print_jobs.find(query, {"_id": 0}).to_list(1000)
    return jobs

@api_router.get("/jobs/{job_id}")
async def get_job(job_id: str, user: User = Depends(require_auth)):
    """Get specific job"""
    job = await db.print_jobs.find_one({"job_id": job_id}, {"_id": 0})
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    
    # Check permissions
    if user.role not in ["admin"] and user.user_id not in [job["customer_id"], job["creator_id"]]:
        raise HTTPException(status_code=403, detail="Access denied")
    
    return job

class StatusUpdateRequest(BaseModel):
    status: str

@api_router.put("/jobs/{job_id}/status")
async def update_job_status(job_id: str, body: StatusUpdateRequest, user: User = Depends(require_auth)):
    """Update job status (creator/admin only)"""
    job = await db.print_jobs.find_one({"job_id": job_id}, {"_id": 0})
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    
    # Check permissions
    if user.role not in ["admin", "creator"] or (user.role == "creator" and user.user_id != job["creator_id"]):
        raise HTTPException(status_code=403, detail="Access denied")
    
    await db.print_jobs.update_one({"job_id": job_id}, {"$set": {"status": body.status}})
    
    return {"message": "Status updated", "status": body.status}

@api_router.post("/jobs/{job_id}/photos")
async def add_job_photos(job_id: str, photos: List[str], user: User = Depends(require_auth)):
    """Add photos to a job (creator for completed prints, customer for references)"""
    job = await db.print_jobs.find_one({"job_id": job_id}, {"_id": 0})
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    
    # Check permissions
    if user.user_id not in [job["customer_id"], job["creator_id"]]:
        raise HTTPException(status_code=403, detail="Access denied")
    
    await db.print_jobs.update_one(
        {"job_id": job_id},
        {"$push": {"photos": {"$each": photos}}}
    )
    
    return {"message": "Photos added", "count": len(photos)}

@api_router.post("/jobs/{job_id}/messages")
async def add_message(job_id: str, message: Message, user: User = Depends(require_auth)):
    """Add message to job"""
    job = await db.print_jobs.find_one({"job_id": job_id}, {"_id": 0})
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    
    # Check permissions
    if user.role not in ["admin"] and user.user_id not in [job["customer_id"], job["creator_id"]]:
        raise HTTPException(status_code=403, detail="Access denied")
    
    msg_doc = {
        "sender_id": user.user_id,
        "sender_role": user.role,
        "text": message.text,
        "timestamp": datetime.now(timezone.utc).isoformat()
    }
    
    await db.print_jobs.update_one(
        {"job_id": job_id},
        {"$push": {"messages": msg_doc}}
    )
    
    return msg_doc

@api_router.post("/jobs/{job_id}/rating")
async def rate_job(job_id: str, rating: Rating, user: User = Depends(require_auth)):
    """Rate a completed job (customer only)"""
    job = await db.print_jobs.find_one({"job_id": job_id}, {"_id": 0})
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    
    # Check permissions
    if job["customer_id"] != user.user_id:
        raise HTTPException(status_code=403, detail="Only customer can rate")
    
    if job["status"] != "Delivered":
        raise HTTPException(status_code=400, detail="Can only rate delivered jobs")
    
    rating_doc = {
        "quality": rating.quality,
        "speed": rating.speed,
        "pricing": rating.pricing
    }
    
    await db.print_jobs.update_one(
        {"job_id": job_id},
        {"$set": {"rating": rating_doc}}
    )
    
    return {"message": "Rating submitted", "rating": rating_doc}

@api_router.post("/jobs/{job_id}/review")
async def review_job(job_id: str, review: JobReviewRequest, user: User = Depends(require_auth)):
    """Creator reviews and accepts/rejects job"""
    job = await db.print_jobs.find_one({"job_id": job_id}, {"_id": 0})
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    
    # Check permissions (creator or admin)
    if user.role not in ["admin", "creator"] or (user.role == "creator" and user.user_id != job["creator_id"]):
        raise HTTPException(status_code=403, detail="Access denied")
    
    if job["status"] != "Pending Review":
        raise HTTPException(status_code=400, detail="Job is not pending review")
    
    update_data = {
        "creator_response": review.response_message
    }
    
    if review.action == "accept":
        update_data["status"] = "Awaiting Payment"
        if review.adjusted_price:
            update_data["price"] = review.adjusted_price
    elif review.action == "reject":
        update_data["status"] = "Rejected"
    
    await db.print_jobs.update_one(
        {"job_id": job_id},
        {"$set": update_data}
    )
    
    return {"message": f"Job {review.action}ed", "status": update_data["status"]}

@api_router.get("/gallery")
async def get_gallery():
    """Get public gallery of completed prints with photos"""
    # Get all delivered jobs that have photos
    jobs = await db.print_jobs.find(
        {
            "status": "Delivered",
            "photos": {"$exists": True, "$ne": []}
        },
        {"_id": 0}
    ).sort("created_at", -1).to_list(100)
    
    if not jobs:
        return []
    
    # Batch fetch all referenced users in ONE query
    user_ids = set()
    for job in jobs:
        user_ids.add(job["creator_id"])
        user_ids.add(job["customer_id"])
    
    users = await db.users.find(
        {"user_id": {"$in": list(user_ids)}},
        {"_id": 0, "name": 1, "picture": 1, "user_id": 1}
    ).to_list(200)
    users_map = {u["user_id"]: u for u in users}
    
    gallery_items = []
    for job in jobs:
        gallery_items.append({
            "job_id": job["job_id"],
            "description": job["description"],
            "photos": job["photos"],
            "material": job["material"],
            "dimensions": job["dimensions"],
            "rating": job.get("rating"),
            "creator": users_map.get(job["creator_id"]),
            "customer": users_map.get(job["customer_id"]),
            "created_at": job["created_at"]
        })
    
    return gallery_items

@api_router.get("/users/{user_id}/profile")
async def get_user_profile(user_id: str):
    """Get public user profile"""
    user = await db.users.find_one({"user_id": user_id}, {"_id": 0, "password_hash": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Get stats
    if user["role"] == "creator":
        # Get creator stats with projection (only needed fields)
        jobs = await db.print_jobs.find(
            {"creator_id": user_id},
            {"_id": 0, "status": 1, "rating": 1, "photos": 1, "description": 1, "job_id": 1}
        ).to_list(500)
        completed_jobs = [j for j in jobs if j["status"] == "Delivered"]
        ratings = [j.get("rating") for j in completed_jobs if j.get("rating")]
        
        avg_rating = None
        if ratings:
            avg_rating = sum(
                (r["quality"] + r["speed"] + r["pricing"]) / 3 
                for r in ratings
            ) / len(ratings)
        
        user["stats"] = {
            "total_jobs": len(jobs),
            "completed_jobs": len(completed_jobs),
            "avg_rating": avg_rating,
            "total_reviews": len(ratings)
        }
        
        # Get gallery items
        user["gallery"] = [
            {
                "job_id": j["job_id"],
                "photos": j.get("photos", []),
                "description": j["description"]
            }
            for j in completed_jobs if j.get("photos")
        ][:12]  # Last 12 with photos
    
    else:  # customer
        jobs = await db.print_jobs.find(
            {"customer_id": user_id},
            {"_id": 0, "status": 1, "job_id": 1}
        ).to_list(500)
        user["stats"] = {
            "total_requests": len(jobs),
            "completed": len([j for j in jobs if j["status"] == "Delivered"])
        }
    
    return user

@api_router.put("/users/profile")
async def update_user_profile(profile_data: ProfileUpdate, user: User = Depends(require_auth)):
    """Update user profile"""
    update_data = {}
    for key, value in profile_data.model_dump(exclude_unset=True).items():
        if value is not None:
            update_data[key] = value
    
    if update_data:
        await db.users.update_one(
            {"user_id": user.user_id},
            {"$set": update_data}
        )
    
    updated_user = await db.users.find_one({"user_id": user.user_id}, {"_id": 0, "password_hash": 0})
    return updated_user

# =====================
# CREATOR APPLICATION ROUTES
# =====================

@api_router.post("/creators/apply")
async def apply_as_creator(application: CreatorApplication, user: User = Depends(require_auth)):
    """Submit creator application"""
    if user.role == "creator":
        raise HTTPException(status_code=400, detail="You are already a creator")
    
    # Check if already has pending application
    existing = await db.users.find_one({
        "email": user.email,
        "role": "creator",
        "creator_status": {"$in": ["pending", "approved"]}
    })
    
    if existing:
        raise HTTPException(status_code=400, detail="You already have a pending or approved creator application")
    
    # Create creator profile (pending approval)
    creator_id = f"creator_{uuid.uuid4().hex[:12]}"
    creator_doc = {
        "user_id": creator_id,
        "email": user.email,
        "name": user.name,
        "picture": user.picture,
        "role": "creator",
        "creator_status": "pending",
        "bio": user.bio,
        "location": user.location,
        "phone": user.phone,
        "website": user.website,
        "specialty": application.specialty,
        "years_experience": application.years_experience,
        "printer_models": application.printer_models,
        "available_materials": application.available_materials,
        "max_build_volume": application.max_build_volume,
        "categories": application.categories,
        "why_creator": application.why_creator,
        "sample_work": application.sample_work,
        "created_at": datetime.now(timezone.utc),
        "applied_at": datetime.now(timezone.utc)
    }
    
    await db.users.insert_one(creator_doc)
    creator_doc.pop("_id")
    
    return {"message": "Application submitted successfully", "creator": creator_doc}

@api_router.get("/creators/my-application")
async def get_my_creator_application(user: User = Depends(require_auth)):
    """Get user's creator application status"""
    # If user is already a creator (merged account), return their status
    if user.role == "creator":
        return {
            "status": "approved",
            "onboarding_completed": getattr(user, 'onboarding_completed', None),
            "application": None
        }
    
    # Check for separate creator application doc
    creator_app = await db.users.find_one(
        {"email": user.email, "role": "creator", "creator_status": {"$ne": "merged"}},
        {"_id": 0, "password_hash": 0}
    )
    
    if not creator_app:
        return {"status": "none", "application": None}
    
    return {"status": creator_app.get("creator_status", "none"), "application": creator_app}

@api_router.post("/creators/onboarding")
async def save_onboarding(data: OnboardingData, user: User = Depends(require_auth)):
    """Save creator onboarding data"""
    if user.role != "creator":
        raise HTTPException(status_code=403, detail="Only creators can complete onboarding")
    
    update_fields = {}
    for field in ["bio", "specialty", "printer_models", "available_materials",
                  "max_build_volume", "categories", "turnaround_days", "sample_photos"]:
        val = getattr(data, field, None)
        if val is not None:
            update_fields[field] = val
    
    if update_fields:
        await db.users.update_one({"user_id": user.user_id}, {"$set": update_fields})
    
    # Get updated user
    updated = await db.users.find_one({"user_id": user.user_id}, {"_id": 0, "password_hash": 0})
    return updated

@api_router.post("/creators/onboarding/complete")
async def complete_onboarding(user: User = Depends(require_auth)):
    """Mark onboarding as complete"""
    if user.role != "creator":
        raise HTTPException(status_code=403, detail="Only creators can complete onboarding")
    
    await db.users.update_one(
        {"user_id": user.user_id},
        {"$set": {"onboarding_completed": True}}
    )
    
    # Get updated user
    updated = await db.users.find_one({"user_id": user.user_id}, {"_id": 0, "password_hash": 0})
    return updated

@api_router.get("/creators/pending")
async def get_pending_creators(user: User = Depends(require_auth)):
    """Get pending creator applications (admin only)"""
    if user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    pending = await db.users.find(
        {"role": "creator", "creator_status": "pending"},
        {"_id": 0, "password_hash": 0}
    ).to_list(100)
    
    return pending

@api_router.post("/creators/approve")
async def approve_creator(approval: CreatorApproval, user: User = Depends(require_auth)):
    """Approve or reject creator application (admin only)"""
    if user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    creator = await db.users.find_one({"user_id": approval.creator_id, "role": "creator"})
    if not creator:
        raise HTTPException(status_code=404, detail="Creator not found")
    
    new_status = "approved" if approval.action == "approve" else "rejected"
    
    if approval.action == "approve":
        # Merge creator data into original customer account
        customer = await db.users.find_one({"email": creator["email"], "role": {"$in": ["customer", "admin"]}})
        
        if customer:
            # Upgrade the customer account to creator role
            merge_fields = {
                "role": "creator",
                "creator_status": "approved",
                "specialty": creator.get("specialty"),
                "years_experience": creator.get("years_experience"),
                "printer_models": creator.get("printer_models", []),
                "available_materials": creator.get("available_materials", []),
                "max_build_volume": creator.get("max_build_volume"),
                "categories": creator.get("categories", []),
                "why_creator": creator.get("why_creator"),
                "sample_work": creator.get("sample_work"),
                "onboarding_completed": False,
                "admin_notes": approval.admin_notes,
                "reviewed_at": datetime.now(timezone.utc),
                "reviewed_by": user.user_id,
                "applied_at": creator.get("applied_at"),
            }
            await db.users.update_one({"user_id": customer["user_id"]}, {"$set": merge_fields})
            
            # Archive the separate creator application doc
            await db.users.update_one(
                {"user_id": approval.creator_id},
                {"$set": {"creator_status": "merged", "merged_into": customer["user_id"]}}
            )
            
            return {"message": "Creator approved and account upgraded", "status": new_status}
        else:
            # No customer account found, just approve the creator doc directly
            await db.users.update_one(
                {"user_id": approval.creator_id},
                {"$set": {
                    "creator_status": new_status,
                    "onboarding_completed": False,
                    "admin_notes": approval.admin_notes,
                    "reviewed_at": datetime.now(timezone.utc),
                    "reviewed_by": user.user_id
                }}
            )
    else:
        await db.users.update_one(
            {"user_id": approval.creator_id},
            {"$set": {
                "creator_status": new_status,
                "admin_notes": approval.admin_notes,
                "reviewed_at": datetime.now(timezone.utc),
                "reviewed_by": user.user_id
            }}
        )
    
    return {"message": f"Creator {approval.action}d successfully", "status": new_status}

# =====================
# PAYMENT ROUTES
# =====================

@api_router.post("/payments/checkout/session")
async def create_checkout_session(payment_request: PaymentCheckoutRequest, user: User = Depends(require_auth)):
    """Create Stripe checkout session for a job"""
    job = await db.print_jobs.find_one({"job_id": payment_request.job_id}, {"_id": 0})
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    
    # Check if job belongs to user
    if job["customer_id"] != user.user_id:
        raise HTTPException(status_code=403, detail="Access denied")
    
    # Check if job is awaiting payment
    if job["status"] != "Awaiting Payment":
        raise HTTPException(status_code=400, detail="Job must be accepted by creator first")
    
    # Check if already paid
    if job["payment_status"] == "paid":
        raise HTTPException(status_code=400, detail="Job already paid")
    
    # Initialize Stripe
    origin_url = payment_request.origin_url
    webhook_url = f"{origin_url}/api/webhook/stripe"
    stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
    
    # Create checkout session
    success_url = f"{origin_url}/payment-success?session_id={{CHECKOUT_SESSION_ID}}"
    cancel_url = f"{origin_url}/payment-cancel"
    
    checkout_request = CheckoutSessionRequest(
        amount=float(job["price"]),
        currency="usd",
        success_url=success_url,
        cancel_url=cancel_url,
        metadata={
            "job_id": job["job_id"],
            "customer_id": user.user_id,
            "creator_id": job["creator_id"]
        }
    )
    
    session: CheckoutSessionResponse = await stripe_checkout.create_checkout_session(checkout_request)
    
    # Create payment transaction record
    transaction_doc = {
        "transaction_id": f"txn_{uuid.uuid4().hex[:12]}",
        "job_id": job["job_id"],
        "customer_id": user.user_id,
        "session_id": session.session_id,
        "amount": job["price"],
        "currency": "usd",
        "payment_status": "pending",
        "created_at": datetime.now(timezone.utc)
    }
    await db.payment_transactions.insert_one(transaction_doc)
    
    # Update job with session ID
    await db.print_jobs.update_one(
        {"job_id": job["job_id"]},
        {"$set": {"payment_session_id": session.session_id}}
    )
    
    return {"url": session.url, "session_id": session.session_id}

@api_router.get("/payments/checkout/status/{session_id}")
async def get_checkout_status(session_id: str, request: Request, user: User = Depends(require_auth)):
    """Get payment status and update database"""
    # Initialize Stripe
    host_url = str(request.base_url)
    webhook_url = f"{host_url}api/webhook/stripe"
    stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
    
    # Get status from Stripe
    checkout_status: CheckoutStatusResponse = await stripe_checkout.get_checkout_status(session_id)
    
    # Update transaction record
    transaction = await db.payment_transactions.find_one({"session_id": session_id}, {"_id": 0})
    if not transaction:
        raise HTTPException(status_code=404, detail="Transaction not found")
    
    # Only update if status changed and not already processed
    if transaction["payment_status"] != "paid" and checkout_status.payment_status == "paid":
        # Update transaction
        await db.payment_transactions.update_one(
            {"session_id": session_id},
            {"$set": {
                "payment_status": "paid",
                "updated_at": datetime.now(timezone.utc)
            }}
        )
        
        # Update job - mark as paid and move to In Queue
        await db.print_jobs.update_one(
            {"job_id": transaction["job_id"]},
            {"$set": {
                "payment_status": "paid",
                "status": "In Queue"  # Move to queue after payment
            }}
        )
    
    return {
        "status": checkout_status.status,
        "payment_status": checkout_status.payment_status,
        "amount": checkout_status.amount_total / 100,  # Convert from cents
        "currency": checkout_status.currency
    }

@api_router.post("/webhook/stripe")
async def stripe_webhook(request: Request):
    """Handle Stripe webhooks"""
    body = await request.body()
    signature = request.headers.get("Stripe-Signature")
    
    host_url = str(request.base_url)
    webhook_url = f"{host_url}api/webhook/stripe"
    stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
    
    try:
        webhook_response = await stripe_checkout.handle_webhook(body, signature)
        
        # Process webhook
        if webhook_response.payment_status == "paid":
            transaction = await db.payment_transactions.find_one(
                {"session_id": webhook_response.session_id},
                {"_id": 0}
            )
            
            if transaction and transaction["payment_status"] != "paid":
                await db.payment_transactions.update_one(
                    {"session_id": webhook_response.session_id},
                    {"$set": {"payment_status": "paid"}}
                )
                
                await db.print_jobs.update_one(
                    {"job_id": transaction["job_id"]},
                    {"$set": {"payment_status": "paid"}}
                )
        
        return {"status": "success"}
    except Exception as e:
        logger.error(f"Webhook error: {e}")
        raise HTTPException(status_code=400, detail="Webhook processing failed")

# =====================
# FILE UPLOAD/DOWNLOAD ROUTES
# =====================

ALLOWED_3D_EXTS = {"stl", "obj", "3mf"}
ALLOWED_IMAGE_EXTS = {"jpg", "jpeg", "png", "gif", "webp"}
MAX_FILE_SIZE = 50 * 1024 * 1024  # 50MB

MIME_TYPES = {
    "jpg": "image/jpeg", "jpeg": "image/jpeg", "png": "image/png",
    "gif": "image/gif", "webp": "image/webp",
    "stl": "application/octet-stream", "obj": "application/octet-stream",
    "3mf": "application/octet-stream",
}

@api_router.post("/upload/file")
async def upload_file(file: UploadFile = File(...), user: User = Depends(require_auth)):
    """Upload a 3D model file or image. Returns the stored file info."""
    if not file.filename:
        raise HTTPException(status_code=400, detail="No filename provided")

    ext = file.filename.rsplit(".", 1)[-1].lower() if "." in file.filename else ""
    all_allowed = ALLOWED_3D_EXTS | ALLOWED_IMAGE_EXTS
    if ext not in all_allowed:
        raise HTTPException(status_code=400, detail=f"Unsupported file type. Allowed: {', '.join(sorted(all_allowed))}")

    data = await file.read()
    if len(data) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="File too large. Max 50MB")

    file_id = uuid.uuid4().hex[:16]
    storage_path = f"{APP_NAME}/uploads/{user.user_id}/{file_id}.{ext}"
    content_type = MIME_TYPES.get(ext, file.content_type or "application/octet-stream")

    result = put_object(storage_path, data, content_type)

    file_doc = {
        "file_id": file_id,
        "storage_path": result["path"],
        "original_filename": file.filename,
        "content_type": content_type,
        "size": result.get("size", len(data)),
        "uploaded_by": user.user_id,
        "file_type": "3d_model" if ext in ALLOWED_3D_EXTS else "image",
        "is_deleted": False,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.files.insert_one(file_doc)
    file_doc.pop("_id", None)

    return {"file_id": file_id, "storage_path": result["path"], "original_filename": file.filename}

@api_router.get("/files/{file_id}")
async def download_file(file_id: str, auth: Optional[str] = Query(None), authorization: Optional[str] = Header(None)):
    """Download a file by file_id. Supports query param auth for img tags."""
    record = await db.files.find_one({"file_id": file_id, "is_deleted": False}, {"_id": 0})
    if not record:
        raise HTTPException(status_code=404, detail="File not found")

    data, content_type = get_object(record["storage_path"])
    return Response(content=data, media_type=record.get("content_type", content_type))

@api_router.post("/jobs/{job_id}/upload-photo")
async def upload_job_photo(job_id: str, file: UploadFile = File(...), user: User = Depends(require_auth)):
    """Upload a photo to a job (for gallery)."""
    job = await db.print_jobs.find_one({"job_id": job_id}, {"_id": 0})
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    if user.user_id not in [job["customer_id"], job["creator_id"]] and user.role != "admin":
        raise HTTPException(status_code=403, detail="Access denied")

    if not file.filename:
        raise HTTPException(status_code=400, detail="No filename")

    ext = file.filename.rsplit(".", 1)[-1].lower() if "." in file.filename else ""
    if ext not in ALLOWED_IMAGE_EXTS:
        raise HTTPException(status_code=400, detail="Only image files allowed (jpg, png, gif, webp)")

    data = await file.read()
    if len(data) > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Image too large. Max 10MB")

    file_id = uuid.uuid4().hex[:16]
    storage_path = f"{APP_NAME}/jobs/{job_id}/{file_id}.{ext}"
    content_type = MIME_TYPES.get(ext, "image/jpeg")

    result = put_object(storage_path, data, content_type)

    # Save file record
    file_doc = {
        "file_id": file_id,
        "storage_path": result["path"],
        "original_filename": file.filename,
        "content_type": content_type,
        "size": result.get("size", len(data)),
        "uploaded_by": user.user_id,
        "job_id": job_id,
        "file_type": "photo",
        "is_deleted": False,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.files.insert_one(file_doc)

    # Add photo URL to job
    photo_url = f"/api/files/{file_id}"
    await db.print_jobs.update_one(
        {"job_id": job_id},
        {"$push": {"photos": photo_url}}
    )

    return {"file_id": file_id, "photo_url": photo_url}

# =====================
# BASIC ROUTES
# =====================

@api_router.get("/")
async def root():
    return {"message": "LayerForge API v2.0"}

# Include router
app.include_router(api_router)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup():
    try:
        init_storage()
        logger.info("Object storage initialized successfully")
    except Exception as e:
        logger.error(f"Storage init failed (will retry on first upload): {e}")

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()