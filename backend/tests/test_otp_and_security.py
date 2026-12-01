"""
Unit Tests for Registration and Security Hardening
Tests:
- /api/auth/register: direct registration & duplicate email rejection
- Salted PBKDF2-SHA256 password hashing & constant-time verification
- JWT cryptographic signature enforcement (no unverified decode)
"""

import pytest
from app.routers.auth import hash_password, verify_password


def test_salted_password_hashing():
    plain = "SuperSecret123!"
    stored = hash_password(plain)
    assert stored.startswith("pbkdf2_sha256$")
    assert verify_password(plain, stored) is True
    assert verify_password("WrongPassword!", stored) is False

    # Test legacy unsalted SHA-256 fallback compatibility
    import hashlib
    legacy = hashlib.sha256(plain.encode("utf-8")).hexdigest()
    assert verify_password(plain, legacy) is True
    assert verify_password("WrongPassword!", legacy) is False


def test_direct_registration_and_duplicate_rejection(client):
    test_email = "directuser@gmail.com"

    # 1. Direct registration succeeds with 201 and returns JWT access token
    r_reg = client.post("/api/auth/register", json={
        "email": test_email,
        "password": "password123",
        "full_name": "Direct User",
        "role": "tenant"
    })
    assert r_reg.status_code == 201
    auth_data = r_reg.json()
    assert "access_token" in auth_data
    assert auth_data["user"]["email"] == test_email

    # 2. Duplicate registration with the same email fails with 400
    r_dup = client.post("/api/auth/register", json={
        "email": test_email,
        "password": "password123",
        "full_name": "Direct User",
        "role": "tenant"
    })
    assert r_dup.status_code == 400
    assert "already exists" in r_dup.json()["detail"].lower()


def test_jwt_signature_enforcement(client):
    # Attempting to access /api/auth/me with a forged token must fail with 401
    import jwt
    from datetime import datetime, timezone, timedelta

    forged_token = jwt.encode(
        {"sub": "fake-id", "email": "hacker@evil.com", "role": "landlord", "exp": datetime.now(timezone.utc) + timedelta(days=1)},
        "wrong-secret-key",
        algorithm="HS256"
    )

    r = client.get("/api/auth/me", headers={"Authorization": f"Bearer {forged_token}"})
    assert r.status_code == 401
