import React, { useState, useMemo, useEffect } from "react";
import "@/App.css";
import "@/colors.css";
import { Card, CardContent } from "@/components/ui/card";
import { API } from "@/lib/constants";

// Auth components
import { AuthCallback } from "@/components/auth/AuthCallback";
import { LoginForm } from "@/components/auth/LoginForm";
import { RegisterForm } from "@/components/auth/RegisterForm";

// Layout
import { Header } from "@/components/layout/Header";
import { Navigation } from "@/components/layout/Navigation";

// Pages
import { LandingPage } from "@/components/landing/LandingPage";
import { Marketplace } from "@/components/marketplace/Marketplace";
import { CreatorDashboard } from "@/components/jobs/CreatorDashboard";
import { RequestForm } from "@/components/jobs/RequestForm";
import { JobTracking } from "@/components/jobs/JobTracking";
import { Gallery } from "@/components/gallery/Gallery";
import { ProfilePage } from "@/components/profile/ProfilePage";
import { CreatorApplicationForm } from "@/components/creator/CreatorApplicationForm";
import { CreatorOnboarding } from "@/components/creator/CreatorOnboarding";
import { CreatorPortfolio } from "@/components/creator/CreatorPortfolio";
import { PendingCreators } from "@/components/admin/PendingCreators";
import { MessagingPanel } from "@/components/common/MessagingPanel";

function App() {
  // Check for auth callback and creator portfolio hash routes
  const isAuthCallback = window.location.hash?.includes("session_id=");
  const creatorPortfolioMatch = window.location.hash?.match(/#\/creator\/([^&/]+)/);
  const portfolioCreatorId = creatorPortfolioMatch ? creatorPortfolioMatch[1] : null;

  const [isAuthenticated, setIsAuthenticated] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [authView, setAuthView] = useState("landing"); // landing, login, register

  // App state
  const [step, setStep] = useState("creators");
  const [creators, setCreators] = useState([]);
  const [selectedCreator, setSelectedCreator] = useState(null);
  const [allJobs, setAllJobs] = useState([]);
  const [galleryItems, setGalleryItems] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [activeRatingId, setActiveRatingId] = useState(null);
  const [editingProfile, setEditingProfile] = useState(false);
  const [creatorApplication, setCreatorApplication] = useState(null);
  const [pendingCreators, setPendingCreators] = useState([]);

  // Filters
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [materialFilter, setMaterialFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");

  // Check auth on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch(`${API}/auth/me`, {
          credentials: "include",
        });
        if (response.ok) {
          const user = await response.json();
          setCurrentUser(user);
          setIsAuthenticated(true);
        } else {
          setIsAuthenticated(false);
        }
      } catch (error) {
        setIsAuthenticated(false);
      }
    };
    checkAuth();
  }, []);

  // Load data when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      loadCreators();
      loadJobs();
      loadGallery();
      loadCreatorApplication();
      if (currentUser?.role === "admin") {
        loadPendingCreators();
      }
    }
  }, [isAuthenticated, currentUser?.role]);

  const loadCreators = async () => {
    try {
      const response = await fetch(`${API}/creators`, { credentials: "include" });
      if (response.ok) setCreators(await response.json());
    } catch (error) {
      console.error("Failed to load creators:", error);
    }
  };

  const loadJobs = async () => {
    try {
      const response = await fetch(`${API}/jobs`, { credentials: "include" });
      if (response.ok) setAllJobs(await response.json());
    } catch (error) {
      console.error("Failed to load jobs:", error);
    }
  };

  const loadGallery = async () => {
    try {
      const response = await fetch(`${API}/gallery`, { credentials: "include" });
      if (response.ok) setGalleryItems(await response.json());
    } catch (error) {
      console.error("Failed to load gallery:", error);
    }
  };

  const loadCreatorApplication = async () => {
    try {
      const response = await fetch(`${API}/creators/my-application`, { credentials: "include" });
      if (response.ok) setCreatorApplication(await response.json());
    } catch (error) {
      console.error("Failed to load application:", error);
    }
  };

  const loadPendingCreators = async () => {
    try {
      const response = await fetch(`${API}/creators/pending`, { credentials: "include" });
      if (response.ok) setPendingCreators(await response.json());
    } catch (error) {
      console.error("Failed to load pending creators:", error);
    }
  };

  const handleAuth = (user) => {
    setCurrentUser(user);
    setIsAuthenticated(true);
  };

  const handleLogout = async () => {
    try {
      await fetch(`${API}/auth/logout`, { method: "POST", credentials: "include" });
    } catch (error) {
      console.error("Logout error:", error);
    }
    setCurrentUser(null);
    setIsAuthenticated(false);
    setAuthView("landing");
  };

  const updateProfile = async (profileData) => {
    try {
      const response = await fetch(`${API}/users/profile`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(profileData),
      });
      if (response.ok) {
        setCurrentUser(await response.json());
        setEditingProfile(false);
      }
    } catch (error) {
      console.error("Profile update error:", error);
    }
  };

  const submitCreatorApplication = async (applicationData) => {
    try {
      const response = await fetch(`${API}/creators/apply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(applicationData),
      });
      if (response.ok) {
        await loadCreatorApplication();
        setStep("creators");
        alert("Application submitted! You'll be notified once reviewed.");
      } else {
        const data = await response.json();
        alert(data.detail || "Failed to submit application");
      }
    } catch (error) {
      console.error("Application error:", error);
      alert("Failed to submit application");
    }
  };

  const approveCreator = async (creatorId, action, notes) => {
    try {
      const response = await fetch(`${API}/creators/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ creator_id: creatorId, action, admin_notes: notes }),
      });
      if (response.ok) {
        await loadPendingCreators();
        alert(`Creator ${action}d successfully!`);
      }
    } catch (error) {
      console.error("Approval error:", error);
    }
  };

  const submitRequest = async (requestData) => {
    try {
      const response = await fetch(`${API}/jobs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(requestData),
      });
      if (response.ok) {
        await loadJobs();
        setStep("track");
      }
    } catch (error) {
      console.error("Failed to create job:", error);
    }
  };

  const updateJobStatus = async (jobId, nextStatus) => {
    try {
      const response = await fetch(`${API}/jobs/${jobId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status: nextStatus }),
      });
      if (response.ok) await loadJobs();
    } catch (error) {
      console.error("Failed to update status:", error);
    }
  };

  const handleJobReview = async (jobId, action, message, adjustedPrice) => {
    try {
      const response = await fetch(`${API}/jobs/${jobId}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ action, response_message: message, adjusted_price: adjustedPrice }),
      });
      if (response.ok) await loadJobs();
    } catch (error) {
      console.error("Review error:", error);
    }
  };

  const sendMessage = async (text) => {
    try {
      const response = await fetch(`${API}/jobs/${activeChatId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          job_id: activeChatId,
          sender_id: currentUser.user_id,
          sender_role: currentUser.role,
          text,
        }),
      });
      if (response.ok) await loadJobs();
    } catch (error) {
      console.error("Failed to send message:", error);
    }
  };

  const submitRating = async (rating) => {
    try {
      const response = await fetch(`${API}/jobs/${activeRatingId}/rating`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ job_id: activeRatingId, ...rating }),
      });
      if (response.ok) {
        setActiveRatingId(null);
        await loadJobs();
      }
    } catch (error) {
      console.error("Failed to submit rating:", error);
    }
  };

  const handlePayment = async (jobId) => {
    try {
      // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS
      const originUrl = window.location.origin;
      const response = await fetch(`${API}/payments/checkout/session`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ job_id: jobId, origin_url: originUrl }),
      });
      if (response.ok) {
        const data = await response.json();
        window.location.href = data.url;
      }
    } catch (error) {
      console.error("Payment error:", error);
    }
  };

  // Filtered jobs
  const myJobs = useMemo(() => {
    let filtered = allJobs;

    if (currentUser?.role === "customer") {
      filtered = filtered.filter((j) => j.customer_id === currentUser.user_id);
    } else if (currentUser?.role === "creator") {
      filtered = filtered.filter((j) => j.creator_id === currentUser.user_id);
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((j) => j.status === statusFilter);
    }
    if (paymentFilter !== "all") {
      filtered = filtered.filter((j) => j.payment_status === paymentFilter);
    }
    if (searchQuery) {
      filtered = filtered.filter(
        (j) =>
          j.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          j.job_id.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    return filtered;
  }, [allJobs, currentUser, statusFilter, paymentFilter, searchQuery]);

  const activeChat = allJobs.find((j) => j.job_id === activeChatId);

  // Check payment status on return
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get("session_id");

    if (sessionId && isAuthenticated) {
      let attempts = 0;
      const poll = async () => {
        if (attempts >= 5) return;
        try {
          const response = await fetch(`${API}/payments/checkout/status/${sessionId}`, {
            credentials: "include",
          });
          if (response.ok) {
            const data = await response.json();
            if (data.payment_status === "paid") {
              await loadJobs();
              window.history.replaceState({}, document.title, "/");
              return;
            }
          }
          attempts++;
          setTimeout(poll, 2000);
        } catch (error) {
          console.error("Payment status check error:", error);
        }
      };
      poll();
    }
  }, [isAuthenticated]);

  // Auth callback handling
  if (isAuthCallback) {
    return <AuthCallback onAuthComplete={handleAuth} />;
  }

  // Public creator portfolio page (accessible without auth)
  if (portfolioCreatorId) {
    return (
      <CreatorPortfolio
        creatorId={portfolioCreatorId}
        isAuthenticated={isAuthenticated}
        onRequestPrint={(creator) => {
          // Clear the hash and navigate to request form
          window.history.replaceState({}, document.title, "/");
          setSelectedCreator(creator);
          setStep("request");
        }}
        onBack={() => {
          window.history.replaceState({}, document.title, "/");
          window.location.reload();
        }}
        onShowLogin={() => {
          window.history.replaceState({}, document.title, "/");
          setAuthView("login");
        }}
      />
    );
  }

  // Loading state
  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--navy-deep)' }}>
        <Card>
          <CardContent className="p-8">
            <p>Loading...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Not authenticated — show landing or auth forms
  if (!isAuthenticated) {
    if (authView === "login") {
      return (
        <div className="min-h-screen flex items-center justify-center p-6" style={{
          background: 'linear-gradient(135deg, #1a2332 0%, #2f5a9d 50%, #ff6b35 100%)'
        }}>
          <div className="space-y-6 w-full max-w-md">
            <LoginForm
              onLogin={handleAuth}
              onSwitchToRegister={() => setAuthView("register")}
            />
            <p className="text-center text-sm text-white/70">
              <button onClick={() => setAuthView("landing")} className="hover:underline">
                Back to home
              </button>
            </p>
          </div>
        </div>
      );
    }

    if (authView === "register") {
      return (
        <div className="min-h-screen flex items-center justify-center p-6" style={{
          background: 'linear-gradient(135deg, #1a2332 0%, #2f5a9d 50%, #ff6b35 100%)'
        }}>
          <div className="space-y-6 w-full max-w-md">
            <RegisterForm
              onRegister={handleAuth}
              onSwitchToLogin={() => setAuthView("login")}
            />
            <p className="text-center text-sm text-white/70">
              <button onClick={() => setAuthView("landing")} className="hover:underline">
                Back to home
              </button>
            </p>
          </div>
        </div>
      );
    }

    return (
      <LandingPage
        onShowLogin={() => setAuthView("login")}
        onShowRegister={() => setAuthView("register")}
      />
    );
  }

  // Show onboarding wizard for newly approved creators
  if (
    currentUser?.role === "creator" &&
    currentUser?.onboarding_completed === false
  ) {
    return (
      <CreatorOnboarding
        currentUser={currentUser}
        onComplete={(updatedUser) => {
          setCurrentUser(updatedUser);
        }}
      />
    );
  }

  // Authenticated app
  return (
    <div className="min-h-screen" style={{
      background: 'linear-gradient(135deg, #e8edf5 0%, #f8f9fa 50%, #fff4ed 100%)'
    }}>
      <div className="max-w-4xl mx-auto p-3 md:p-6 space-y-4 md:space-y-6">
        <Header
          currentUser={currentUser}
          jobCount={myJobs.length}
          creatorApplication={creatorApplication}
          onNavigate={setStep}
          onLogout={handleLogout}
        />

        <Navigation
          currentUser={currentUser}
          step={step}
          onNavigate={setStep}
          pendingCreatorsCount={pendingCreators.length}
        />

        {/* Creator Dashboard */}
        {currentUser.role === "creator" && step === "creators" && (
          <CreatorDashboard
            myJobs={myJobs}
            onReview={handleJobReview}
            onUpdateStatus={updateJobStatus}
            onOpenChat={setActiveChatId}
            onJobsReload={loadJobs}
            currentUser={currentUser}
          />
        )}

        {/* Marketplace (Customer) */}
        {step === "creators" && currentUser.role === "customer" && (
          <Marketplace
            creators={creators}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            categoryFilter={categoryFilter}
            onCategoryChange={setCategoryFilter}
            materialFilter={materialFilter}
            onMaterialChange={setMaterialFilter}
            onSelectCreator={(c) => {
              setSelectedCreator(c);
              setStep("request");
            }}
            onViewPortfolio={(creatorId) => {
              window.location.hash = `/creator/${creatorId}`;
            }}
          />
        )}

        {/* Marketplace (Admin view) */}
        {step === "creators" && currentUser.role === "admin" && (
          <Marketplace
            creators={creators}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            categoryFilter={categoryFilter}
            onCategoryChange={setCategoryFilter}
            materialFilter={materialFilter}
            onMaterialChange={setMaterialFilter}
            onSelectCreator={() => {}}
            onViewPortfolio={(creatorId) => {
              window.location.hash = `/creator/${creatorId}`;
            }}
          />
        )}

        {/* Request Form */}
        {step === "request" && selectedCreator && currentUser.role === "customer" && (
          <RequestForm
            selectedCreator={selectedCreator}
            onSubmit={submitRequest}
            onCancel={() => setStep("creators")}
          />
        )}

        {/* Job Tracking */}
        {step === "track" && (
          <JobTracking
            myJobs={myJobs}
            currentUser={currentUser}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            statusFilter={statusFilter}
            onStatusChange={setStatusFilter}
            paymentFilter={paymentFilter}
            onPaymentChange={setPaymentFilter}
            onOpenChat={setActiveChatId}
            onPayment={handlePayment}
            onRate={setActiveRatingId}
            activeRatingId={activeRatingId}
            onSubmitRating={submitRating}
            onCancelRating={() => setActiveRatingId(null)}
            onJobsReload={loadJobs}
          />
        )}

        {/* Gallery */}
        {step === "gallery" && <Gallery galleryItems={galleryItems} />}

        {/* Creator Application Form */}
        {step === "apply-creator" && currentUser.role === "customer" && (
          <CreatorApplicationForm
            onSubmit={submitCreatorApplication}
            onCancel={() => setStep("creators")}
          />
        )}

        {/* Pending Creator Approvals (Admin) */}
        {step === "pending-creators" && currentUser.role === "admin" && (
          <PendingCreators
            pendingCreators={pendingCreators}
            onApprove={approveCreator}
          />
        )}

        {/* Profile Page */}
        {step === "profile" && (
          <ProfilePage
            user={currentUser}
            editing={editingProfile}
            onEdit={() => setEditingProfile(true)}
            onCancel={() => setEditingProfile(false)}
            onSave={updateProfile}
          />
        )}

        {/* Messaging Panel */}
        {activeChatId && activeChat && (
          <MessagingPanel
            job={activeChat}
            currentUser={currentUser}
            onSendMessage={sendMessage}
            onClose={() => setActiveChatId(null)}
          />
        )}
      </div>
    </div>
  );
}

export default App;
