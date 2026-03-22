"""
LayerForge API Tests
Tests for authentication, creators, jobs, gallery, and file upload endpoints
"""
import pytest
import requests
import os
import uuid
from datetime import datetime

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

class TestHealthAndBasic:
    """Basic API health checks"""
    
    def test_api_root(self):
        """Test API root endpoint"""
        response = requests.get(f"{BASE_URL}/api/")
        assert response.status_code == 200
        data = response.json()
        assert "message" in data
        print(f"API Root: {data}")


class TestAuthEndpoints:
    """Authentication endpoint tests"""
    
    def test_register_new_user(self):
        """Test user registration"""
        unique_email = f"test_user_{uuid.uuid4().hex[:8]}@example.com"
        response = requests.post(f"{BASE_URL}/api/auth/register", json={
            "email": unique_email,
            "password": "testpass123",
            "name": "Test User",
            "role": "customer"
        })
        assert response.status_code == 200, f"Registration failed: {response.text}"
        data = response.json()
        assert "user" in data
        assert "session_token" in data
        assert data["user"]["email"] == unique_email
        assert data["user"]["role"] == "customer"
        print(f"Registered user: {data['user']['email']}")
        return data
    
    def test_register_duplicate_email(self):
        """Test duplicate email registration fails"""
        unique_email = f"test_dup_{uuid.uuid4().hex[:8]}@example.com"
        # First registration
        requests.post(f"{BASE_URL}/api/auth/register", json={
            "email": unique_email,
            "password": "testpass123",
            "name": "Test User",
            "role": "customer"
        })
        # Second registration with same email
        response = requests.post(f"{BASE_URL}/api/auth/register", json={
            "email": unique_email,
            "password": "testpass123",
            "name": "Test User 2",
            "role": "customer"
        })
        assert response.status_code == 400
        print("Duplicate email correctly rejected")
    
    def test_login_admin_user(self):
        """Test admin login with provided credentials"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": "raptorrex.11.lf@gmail.com",
            "password": "Lifefindsaway"
        })
        assert response.status_code == 200, f"Admin login failed: {response.text}"
        data = response.json()
        assert "user" in data
        assert "session_token" in data
        assert data["user"]["role"] == "admin"
        print(f"Admin login successful: {data['user']['name']}, role: {data['user']['role']}")
        return data
    
    def test_login_invalid_credentials(self):
        """Test login with invalid credentials"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": "nonexistent@example.com",
            "password": "wrongpassword"
        })
        assert response.status_code == 401
        print("Invalid credentials correctly rejected")
    
    def test_auth_me_without_token(self):
        """Test /auth/me without authentication"""
        response = requests.get(f"{BASE_URL}/api/auth/me")
        assert response.status_code == 401
        print("Unauthenticated /auth/me correctly rejected")
    
    def test_auth_me_with_token(self):
        """Test /auth/me with valid token"""
        # First login
        login_response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": "raptorrex.11.lf@gmail.com",
            "password": "Lifefindsaway"
        })
        assert login_response.status_code == 200
        token = login_response.json()["session_token"]
        
        # Test /auth/me
        response = requests.get(f"{BASE_URL}/api/auth/me", 
                               headers={"Authorization": f"Bearer {token}"})
        assert response.status_code == 200
        data = response.json()
        assert "user_id" in data
        assert "email" in data
        print(f"Auth me successful: {data['email']}")


class TestCreatorEndpoints:
    """Creator-related endpoint tests"""
    
    def test_get_creators_list(self):
        """Test getting list of creators"""
        response = requests.get(f"{BASE_URL}/api/creators")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"Found {len(data)} creators")
        return data
    
    def test_get_creators_with_filters(self):
        """Test getting creators with filters"""
        response = requests.get(f"{BASE_URL}/api/creators?material=PLA")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"Found {len(data)} creators with PLA material")
    
    def test_get_pending_creators_admin(self):
        """Test getting pending creators (admin only)"""
        # Login as admin
        login_response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": "raptorrex.11.lf@gmail.com",
            "password": "Lifefindsaway"
        })
        assert login_response.status_code == 200
        token = login_response.json()["session_token"]
        
        # Get pending creators
        response = requests.get(f"{BASE_URL}/api/creators/pending",
                               headers={"Authorization": f"Bearer {token}"})
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"Found {len(data)} pending creators")
    
    def test_get_pending_creators_unauthorized(self):
        """Test getting pending creators without admin role"""
        # Register a regular user
        unique_email = f"test_nonadmin_{uuid.uuid4().hex[:8]}@example.com"
        reg_response = requests.post(f"{BASE_URL}/api/auth/register", json={
            "email": unique_email,
            "password": "testpass123",
            "name": "Non Admin User",
            "role": "customer"
        })
        assert reg_response.status_code == 200
        token = reg_response.json()["session_token"]
        
        # Try to get pending creators
        response = requests.get(f"{BASE_URL}/api/creators/pending",
                               headers={"Authorization": f"Bearer {token}"})
        assert response.status_code == 403
        print("Non-admin correctly denied access to pending creators")


class TestJobEndpoints:
    """Job-related endpoint tests"""
    
    def test_get_jobs_authenticated(self):
        """Test getting jobs for authenticated user"""
        # Login as admin
        login_response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": "raptorrex.11.lf@gmail.com",
            "password": "Lifefindsaway"
        })
        assert login_response.status_code == 200
        token = login_response.json()["session_token"]
        
        # Get jobs
        response = requests.get(f"{BASE_URL}/api/jobs",
                               headers={"Authorization": f"Bearer {token}"})
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"Found {len(data)} jobs")
    
    def test_get_jobs_unauthenticated(self):
        """Test getting jobs without authentication"""
        response = requests.get(f"{BASE_URL}/api/jobs")
        assert response.status_code == 401
        print("Unauthenticated job access correctly rejected")


class TestGalleryEndpoints:
    """Gallery endpoint tests"""
    
    def test_get_gallery(self):
        """Test getting gallery items"""
        response = requests.get(f"{BASE_URL}/api/gallery")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"Found {len(data)} gallery items")


class TestFileEndpoints:
    """File upload/download endpoint tests"""
    
    def test_upload_endpoint_exists(self):
        """Test that upload endpoint exists (requires auth)"""
        response = requests.post(f"{BASE_URL}/api/upload/file")
        # Should return 401 (unauthorized) or 422 (validation error), not 404
        assert response.status_code in [401, 422], f"Unexpected status: {response.status_code}"
        print(f"Upload endpoint exists, returned {response.status_code}")
    
    def test_file_download_endpoint_exists(self):
        """Test that file download endpoint exists"""
        response = requests.get(f"{BASE_URL}/api/files/nonexistent")
        # Should return 404 (not found), not 405 or other errors
        assert response.status_code == 404
        print("File download endpoint exists, correctly returns 404 for nonexistent file")


class TestUserProfileEndpoints:
    """User profile endpoint tests"""
    
    def test_get_user_profile(self):
        """Test getting a user profile"""
        # First login to get a user_id
        login_response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": "raptorrex.11.lf@gmail.com",
            "password": "Lifefindsaway"
        })
        assert login_response.status_code == 200
        user_id = login_response.json()["user"]["user_id"]
        
        # Get profile
        response = requests.get(f"{BASE_URL}/api/users/{user_id}/profile")
        assert response.status_code == 200
        data = response.json()
        assert "user_id" in data
        assert "name" in data
        print(f"Got profile for user: {data['name']}")
    
    def test_update_profile(self):
        """Test updating user profile"""
        # Login
        login_response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": "raptorrex.11.lf@gmail.com",
            "password": "Lifefindsaway"
        })
        assert login_response.status_code == 200
        token = login_response.json()["session_token"]
        
        # Update profile
        response = requests.put(f"{BASE_URL}/api/users/profile",
                               headers={"Authorization": f"Bearer {token}"},
                               json={"bio": "Test bio update"})
        assert response.status_code == 200
        data = response.json()
        assert data.get("bio") == "Test bio update"
        print("Profile updated successfully")


class TestCreatorApplicationEndpoints:
    """Creator application endpoint tests"""
    
    def test_get_my_application(self):
        """Test getting own creator application status"""
        # Login
        login_response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": "raptorrex.11.lf@gmail.com",
            "password": "Lifefindsaway"
        })
        assert login_response.status_code == 200
        token = login_response.json()["session_token"]
        
        # Get application status
        response = requests.get(f"{BASE_URL}/api/creators/my-application",
                               headers={"Authorization": f"Bearer {token}"})
        assert response.status_code == 200
        data = response.json()
        assert "status" in data
        print(f"Creator application status: {data['status']}")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
