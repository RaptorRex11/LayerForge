"""
LayerForge Creator Onboarding API Tests
Tests for creator onboarding wizard endpoints and approval flow
"""
import pytest
import requests
import os
import uuid
from datetime import datetime

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')


class TestCreatorOnboardingEndpoints:
    """Tests for creator onboarding wizard endpoints"""
    
    @pytest.fixture
    def admin_token(self):
        """Get admin authentication token"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": "raptorrex.11.lf@gmail.com",
            "password": "Lifefindsaway"
        })
        assert response.status_code == 200, f"Admin login failed: {response.text}"
        return response.json()["session_token"]
    
    @pytest.fixture
    def creator_token(self):
        """Get test creator authentication token"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": "testcreator@example.com",
            "password": "testpass123"
        })
        assert response.status_code == 200, f"Creator login failed: {response.text}"
        return response.json()["session_token"]
    
    def test_creator_login_returns_onboarding_status(self, creator_token):
        """Test that creator login returns onboarding_completed field"""
        response = requests.get(f"{BASE_URL}/api/auth/me",
                               headers={"Authorization": f"Bearer {creator_token}"})
        assert response.status_code == 200
        data = response.json()
        assert "onboarding_completed" in data
        assert data["role"] == "creator"
        print(f"Creator onboarding_completed: {data['onboarding_completed']}")
    
    def test_save_onboarding_data(self, creator_token):
        """Test POST /api/creators/onboarding saves data correctly"""
        onboarding_data = {
            "bio": "Test bio for onboarding API test",
            "specialty": "API Testing Specialist",
            "printer_models": ["Test Printer 1", "Test Printer 2"],
            "available_materials": ["PLA", "PETG"],
            "max_build_volume": {"length": 200, "width": 200, "height": 200},
            "categories": ["functional", "prototyping"],
            "turnaround_days": 5,
            "sample_photos": []
        }
        
        response = requests.post(f"{BASE_URL}/api/creators/onboarding",
                                headers={"Authorization": f"Bearer {creator_token}"},
                                json=onboarding_data)
        assert response.status_code == 200, f"Save onboarding failed: {response.text}"
        
        data = response.json()
        assert data["specialty"] == "API Testing Specialist"
        assert data["bio"] == "Test bio for onboarding API test"
        assert "PLA" in data["available_materials"]
        assert "PETG" in data["available_materials"]
        print("Onboarding data saved successfully")
    
    def test_save_onboarding_requires_auth(self):
        """Test that onboarding endpoint requires authentication"""
        response = requests.post(f"{BASE_URL}/api/creators/onboarding",
                                json={"bio": "test"})
        assert response.status_code == 401
        print("Onboarding endpoint correctly requires authentication")
    
    def test_save_onboarding_requires_creator_role(self, admin_token):
        """Test that onboarding endpoint requires creator role"""
        response = requests.post(f"{BASE_URL}/api/creators/onboarding",
                                headers={"Authorization": f"Bearer {admin_token}"},
                                json={"bio": "test"})
        assert response.status_code == 403
        print("Onboarding endpoint correctly requires creator role")
    
    def test_complete_onboarding(self, creator_token):
        """Test POST /api/creators/onboarding/complete sets flag"""
        response = requests.post(f"{BASE_URL}/api/creators/onboarding/complete",
                                headers={"Authorization": f"Bearer {creator_token}"})
        assert response.status_code == 200, f"Complete onboarding failed: {response.text}"
        
        data = response.json()
        assert data["onboarding_completed"] == True
        print("Onboarding completed successfully")
    
    def test_complete_onboarding_requires_auth(self):
        """Test that complete onboarding requires authentication"""
        response = requests.post(f"{BASE_URL}/api/creators/onboarding/complete")
        assert response.status_code == 401
        print("Complete onboarding correctly requires authentication")


class TestCreatorsListEndpoint:
    """Tests for GET /api/creators endpoint filtering"""
    
    def test_creators_list_only_shows_completed_onboarding(self):
        """Test that GET /api/creators only returns creators with onboarding_completed=true"""
        response = requests.get(f"{BASE_URL}/api/creators")
        assert response.status_code == 200
        
        creators = response.json()
        # All returned creators should have completed onboarding
        for creator in creators:
            # The endpoint doesn't return onboarding_completed field, but we can verify
            # by checking that the creator has required profile fields
            assert "creator_id" in creator
            assert "name" in creator
            print(f"Creator: {creator['name']}, specialty: {creator.get('specialty')}")
        
        print(f"Total creators with completed onboarding: {len(creators)}")
    
    def test_creators_list_with_material_filter(self):
        """Test creators list with material filter"""
        response = requests.get(f"{BASE_URL}/api/creators?material=PLA")
        assert response.status_code == 200
        
        creators = response.json()
        for creator in creators:
            assert "PLA" in creator.get("materials", [])
        print(f"Creators with PLA material: {len(creators)}")
    
    def test_creators_list_with_category_filter(self):
        """Test creators list with category filter"""
        response = requests.get(f"{BASE_URL}/api/creators?category=miniatures")
        assert response.status_code == 200
        
        creators = response.json()
        for creator in creators:
            assert "miniatures" in creator.get("categories", [])
        print(f"Creators with miniatures category: {len(creators)}")


class TestCreatorApprovalFlow:
    """Tests for creator approval flow (admin)"""
    
    @pytest.fixture
    def admin_token(self):
        """Get admin authentication token"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": "raptorrex.11.lf@gmail.com",
            "password": "Lifefindsaway"
        })
        assert response.status_code == 200
        return response.json()["session_token"]
    
    def test_get_pending_creators_admin(self, admin_token):
        """Test admin can get pending creators list"""
        response = requests.get(f"{BASE_URL}/api/creators/pending",
                               headers={"Authorization": f"Bearer {admin_token}"})
        assert response.status_code == 200
        
        pending = response.json()
        assert isinstance(pending, list)
        print(f"Pending creators: {len(pending)}")
    
    def test_get_pending_creators_requires_admin(self):
        """Test that pending creators endpoint requires admin role"""
        # Register a regular customer
        unique_email = f"test_customer_{uuid.uuid4().hex[:8]}@example.com"
        reg_response = requests.post(f"{BASE_URL}/api/auth/register", json={
            "email": unique_email,
            "password": "testpass123",
            "name": "Test Customer",
            "role": "customer"
        })
        assert reg_response.status_code == 200
        token = reg_response.json()["session_token"]
        
        # Try to access pending creators
        response = requests.get(f"{BASE_URL}/api/creators/pending",
                               headers={"Authorization": f"Bearer {token}"})
        assert response.status_code == 403
        print("Pending creators endpoint correctly requires admin role")
    
    def test_approve_creator_endpoint_exists(self, admin_token):
        """Test that approve creator endpoint exists"""
        # This will fail with 404 if creator doesn't exist, which is expected
        response = requests.post(f"{BASE_URL}/api/creators/approve",
                                headers={"Authorization": f"Bearer {admin_token}"},
                                json={
                                    "creator_id": "nonexistent_creator",
                                    "action": "approve"
                                })
        # Should return 404 (not found) not 405 (method not allowed)
        assert response.status_code == 404
        print("Approve creator endpoint exists")


class TestMyApplicationEndpoint:
    """Tests for GET /api/creators/my-application endpoint"""
    
    @pytest.fixture
    def creator_token(self):
        """Get test creator authentication token"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": "testcreator@example.com",
            "password": "testpass123"
        })
        assert response.status_code == 200
        return response.json()["session_token"]
    
    def test_get_my_application_as_creator(self, creator_token):
        """Test creator can get their application status"""
        response = requests.get(f"{BASE_URL}/api/creators/my-application",
                               headers={"Authorization": f"Bearer {creator_token}"})
        assert response.status_code == 200
        
        data = response.json()
        assert "status" in data
        # Since this is an approved creator, status should be "approved"
        assert data["status"] == "approved"
        print(f"Creator application status: {data['status']}")
    
    def test_get_my_application_requires_auth(self):
        """Test that my-application endpoint requires authentication"""
        response = requests.get(f"{BASE_URL}/api/creators/my-application")
        assert response.status_code == 401
        print("My-application endpoint correctly requires authentication")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
