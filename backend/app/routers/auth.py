"""
Authentication Router
Handles salted PBKDF2 password hashing, direct user registration,
and secure JWT access token issuance.
"""

import hashlib
import logging
import secrets
import uuid
from datetime import datetime, timezone
import jwt
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.config import settings
from app.database import get_db, ProfileModel
from app.models.schemas import (
    UserRegisterRequest, UserLoginRequest, AuthTokenResponse, ProfileResponse
)
from app.middleware.auth import create_access_token, get_current_user

logger = logging.getLogger("depositguard.auth")
router = APIRouter(prefix="/auth", tags=["auth"])


def hash_password(password: str, salt: str = None) -> str:
    """OWASP-compliant salted PBKDF2-SHA256 password hashing."""
    if not salt:
        salt = secrets.token_hex(16)
    key = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 100_000)
    return f"pbkdf2_sha256${salt}${key.hex()}"


def verify_password(plain_password: str, stored_hash: str) -> bool:
    """Constant-time password verification with legacy SHA-256 fallback."""
    if not stored_hash:
        return False
    if not stored_hash.startswith("pbkdf2_sha256$"):
        # Legacy unsalted SHA-256 fallback for existing accounts
        legacy_hash = hashlib.sha256(plain_password.encode("utf-8")).hexdigest()
        return secrets.compare_digest(stored_hash, legacy_hash)
    parts = stored_hash.split("$")
    if len(parts) != 3:
        return False
    salt = parts[1]
    expected_hash = parts[2]
    key = hashlib.pbkdf2_hmac("sha256", plain_password.encode("utf-8"), salt.encode("utf-8"), 100_000)
    return secrets.compare_digest(key.hex(), expected_hash)


# =============================================================================
# Registration & Login
# =============================================================================

@router.post("/register", response_model=AuthTokenResponse, status_code=status.HTTP_201_CREATED)
def register(req: UserRegisterRequest, db: Session = Depends(get_db)):
    """
    Registers a new tenant or landlord directly with salted PBKDF2 password hashing.
    Enforces duplicate email rejection without any fake OTP roadblock.
    """
    email_clean = req.email.lower()

    # 1. Verify email uniqueness
    existing = db.query(ProfileModel).filter(ProfileModel.email == email_clean).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email address already exists. Please sign in."
        )

    # 2. Create profile with salted PBKDF2 hash
    user_id = str(uuid.uuid4())
    new_profile = ProfileModel(
        id=user_id,
        email=email_clean,
        password_hash=hash_password(req.password),
        full_name=req.full_name.strip(),
        phone=req.phone.strip() if req.phone else None,
        role=req.role,
        email_verified=True
    )
    db.add(new_profile)
    db.commit()
    db.refresh(new_profile)

    token = create_access_token(user_id=str(new_profile.id), email=new_profile.email, role=new_profile.role)

    return AuthTokenResponse(
        access_token=token,
        token_type="bearer",
        user=ProfileResponse(
            id=str(new_profile.id),
            email=new_profile.email,
            full_name=new_profile.full_name,
            phone=new_profile.phone,
            role=new_profile.role,
            created_at=new_profile.created_at
        )
    )


@router.post("/login", response_model=AuthTokenResponse)
def login(req: UserLoginRequest, db: Session = Depends(get_db)):
    """Authenticates user with constant-time password verification."""
    email_clean = req.email.lower()
    profile = db.query(ProfileModel).filter(ProfileModel.email == email_clean).first()

    if not profile or not verify_password(req.password, profile.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password."
        )

    token = create_access_token(user_id=str(profile.id), email=profile.email, role=profile.role)

    return AuthTokenResponse(
        access_token=token,
        token_type="bearer",
        user=ProfileResponse(
            id=str(profile.id),
            email=profile.email,
            full_name=profile.full_name,
            phone=profile.phone,
            role=profile.role,
            created_at=profile.created_at
        )
    )


@router.get("/me", response_model=ProfileResponse)
def get_me(user: ProfileModel = Depends(get_current_user)):
    """Returns profile for currently authenticated user."""
    return ProfileResponse(
        id=str(user.id),
        email=user.email,
        full_name=user.full_name,
        phone=user.phone,
        role=user.role,
        created_at=user.created_at
    )
