"""
LayerForge Creator Portfolio API Tests
Tests for public creator portfolio endpoint (no auth required)
"""
import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

# Test creator ID from previous iterations
TEST_CREATOR_ID = "user_7d83931d661f"


class TestCreatorPortfolioEndpoint:
    """Tests for GET /api/creators/{creator_id}/portfolio endpoint (public, no auth)"""
    
    def test_portfolio_endpoint_returns_200_for_valid_creator(self):
        """Test that portfolio endpoint returns 200 for valid creator"""
        response = requests.get(f"{BASE_URL}/api/creators/{TEST_CREATOR_ID}/portfolio")
        assert response.status_code == 200, f"Portfolio endpoint failed: {response.text}"
        print(f"Portfolio endpoint returned 200 for creator {TEST_CREATOR_ID}")
    
    def test_portfolio_returns_creator_basic_info(self):
        """Test that portfolio returns creator name, specialty, bio"""
        response = requests.get(f"{BASE_URL}/api/creators/{TEST_CREATOR_ID}/portfolio")
        assert response.status_code == 200
        
        data = response.json()
        assert "creator_id" in data, "Missing creator_id"
        assert "name" in data, "Missing name"
        assert data["creator_id"] == TEST_CREATOR_ID
        print(f"Creator name: {data.get('name')}")
        print(f"Creator specialty: {data.get('specialty')}")
        print(f"Creator bio: {data.get('bio')}")
    
    def test_portfolio_returns_materials_and_equipment(self):
        """Test that portfolio returns materials and printers"""
        response = requests.get(f"{BASE_URL}/api/creators/{TEST_CREATOR_ID}/portfolio")
        assert response.status_code == 200
        
        data = response.json()
        assert "materials" in data, "Missing materials"
        assert "printers" in data, "Missing printers"
        assert isinstance(data["materials"], list), "Materials should be a list"
        assert isinstance(data["printers"], list), "Printers should be a list"
        print(f"Materials: {data.get('materials')}")
        print(f"Printers: {data.get('printers')}")
    
    def test_portfolio_returns_categories(self):
        """Test that portfolio returns categories"""
        response = requests.get(f"{BASE_URL}/api/creators/{TEST_CREATOR_ID}/portfolio")
        assert response.status_code == 200
        
        data = response.json()
        assert "categories" in data, "Missing categories"
        assert isinstance(data["categories"], list), "Categories should be a list"
        print(f"Categories: {data.get('categories')}")
    
    def test_portfolio_returns_stats(self):
        """Test that portfolio returns stats (total_completed, total_ratings, avg_rating)"""
        response = requests.get(f"{BASE_URL}/api/creators/{TEST_CREATOR_ID}/portfolio")
        assert response.status_code == 200
        
        data = response.json()
        assert "total_completed" in data, "Missing total_completed"
        assert "total_ratings" in data, "Missing total_ratings"
        # avg_rating can be None if no ratings
        assert "avg_rating" in data, "Missing avg_rating"
        print(f"Total completed: {data.get('total_completed')}")
        print(f"Total ratings: {data.get('total_ratings')}")
        print(f"Avg rating: {data.get('avg_rating')}")
    
    def test_portfolio_returns_additional_fields(self):
        """Test that portfolio returns additional fields like location, website, turnaround_days"""
        response = requests.get(f"{BASE_URL}/api/creators/{TEST_CREATOR_ID}/portfolio")
        assert response.status_code == 200
        
        data = response.json()
        # These fields may be None but should exist
        assert "location" in data, "Missing location"
        assert "website" in data, "Missing website"
        assert "turnaround_days" in data, "Missing turnaround_days"
        assert "sample_photos" in data, "Missing sample_photos"
        assert "gallery_photos" in data, "Missing gallery_photos"
        assert "ratings_breakdown" in data, "Missing ratings_breakdown"
        assert "member_since" in data, "Missing member_since"
        print(f"Location: {data.get('location')}")
        print(f"Turnaround days: {data.get('turnaround_days')}")
        print(f"Sample photos count: {len(data.get('sample_photos', []))}")
        print(f"Gallery photos count: {len(data.get('gallery_photos', []))}")
    
    def test_portfolio_returns_404_for_nonexistent_creator(self):
        """Test that portfolio returns 404 for nonexistent creator"""
        response = requests.get(f"{BASE_URL}/api/creators/nonexistent_creator_id/portfolio")
        assert response.status_code == 404, f"Expected 404, got {response.status_code}"
        print("Portfolio correctly returns 404 for nonexistent creator")
    
    def test_portfolio_returns_404_for_non_approved_creator(self):
        """Test that portfolio returns 404 for non-approved creator (pending/rejected)"""
        # This test assumes there's no approved creator with this ID
        response = requests.get(f"{BASE_URL}/api/creators/creator_pending_test/portfolio")
        assert response.status_code == 404
        print("Portfolio correctly returns 404 for non-approved creator")
    
    def test_portfolio_no_auth_required(self):
        """Test that portfolio endpoint works without authentication"""
        # Make request without any auth headers
        response = requests.get(f"{BASE_URL}/api/creators/{TEST_CREATOR_ID}/portfolio")
        assert response.status_code == 200, "Portfolio should work without auth"
        print("Portfolio endpoint works without authentication")
    
    def test_portfolio_response_excludes_sensitive_fields(self):
        """Test that portfolio response doesn't include sensitive fields"""
        response = requests.get(f"{BASE_URL}/api/creators/{TEST_CREATOR_ID}/portfolio")
        assert response.status_code == 200
        
        data = response.json()
        # These fields should NOT be in the response
        assert "password_hash" not in data, "password_hash should not be exposed"
        assert "why_creator" not in data, "why_creator should not be exposed"
        assert "admin_notes" not in data, "admin_notes should not be exposed"
        print("Portfolio correctly excludes sensitive fields")


class TestCreatorsListHasPortfolioData:
    """Tests to verify creators list endpoint returns data needed for View Portfolio button"""
    
    def test_creators_list_returns_creator_id(self):
        """Test that creators list returns creator_id for each creator"""
        response = requests.get(f"{BASE_URL}/api/creators")
        assert response.status_code == 200
        
        creators = response.json()
        for creator in creators:
            assert "creator_id" in creator, "Missing creator_id in creators list"
        print(f"All {len(creators)} creators have creator_id")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
