import React, { useState, useMemo, useEffect, useRef } from "react";
import "@/App.css";
import "@/colors.css";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  MessageCircle,
  Package,
  User,
  Star,
  Upload,
  CheckCircle,
  Clock,
  Truck,
  Home,
  LogOut,
  Search,
  CreditCard,
  Camera,
  Filter,
  Mail,
  Lock
} from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// =====================
// CONSTANTS
// =====================
const BUILD_VOLUME = { length: 260, width: 260, height: 260 };
const NEXT_STATES = {
  "Pending Review": [],  // Creator must review first
  "Awaiting Payment": [],  // Customer must pay
  "In Queue": ["Printing"],
  Printing: ["Shipped"],
  Shipped: ["Delivered"],
  Delivered: [],
};

// =====================
// UTILS
// =====================
const calcPrice = (length, width, height, material) => {
  const l = Number(length);
  const w = Number(width);
  const h = Number(height);
  if (!l || !w || !h) return 0;

  const volumeCm3 = (l * w * h) / 1000;
  const effectiveVolume = volumeCm3 * 0.2;
  const gramsUsed = effectiveVolume * 1.24;
  const materialCost = (gramsUsed / 1000) * 22;
  const materialMultiplier = material === "PLA-CF" ? 1.6 : 1;

  const rawPrice = materialCost * 2.0 * materialMultiplier;
  return Math.max(5, Math.round(rawPrice + 2));
};

const avgRating = (ratings) => {
  if (!ratings || ratings.length === 0) return "New";
  const sum = ratings.reduce((a, r) => a + (r.quality + r.speed + r.pricing) / 3, 0);
  return (sum / ratings.length).toFixed(1);
};

const getStatusIcon = (status) => {
  switch (status) {
    case "Pending": return <Clock className="w-4 h-4" />;
    case "In Queue": return <Package className="w-4 h-4" />;
    case "Printing": return <Package className="w-4 h-4" />;
    case "Shipped": return <Truck className="w-4 h-4" />;
    case "Delivered": return <CheckCircle className="w-4 h-4" />;
    default: return null;
  }
};

const getStatusColor = (status) => {
  switch (status) {
    case "Pending Review":
      return "bg-amber-50 text-amber-800 border border-amber-200";
    case "Awaiting Payment":
      return "status-awaiting-payment border border-orange-200";
    case "Rejected":
      return "bg-red-50 text-red-800 border border-red-200";
    case "In Queue":
      return "status-in-queue border border-navy-200";
    case "Printing":
      return "status-printing border border-steel-300";
    case "Shipped":
      return "status-shipped border border-navy-300";
    case "Delivered":
      return "status-delivered border border-orange-200";
    default:
      return "bg-slate-100 text-slate-800";
  }
};

// =====================
// AUTH CALLBACK COMPONENT
// =====================
function AuthCallback({ onAuthComplete }) {
  const hasProcessed = useRef(false);

  useEffect(() => {
    // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
    if (hasProcessed.current) return;
    hasProcessed.current = true;

    const processSession = async () => {
      const hash = window.location.hash;
      const sessionIdMatch = hash.match(/session_id=([^&]+)/);

      if (!sessionIdMatch) {
        window.location.href = "/";
        return;
      }

      const sessionId = sessionIdMatch[1];

      try {
        const response = await fetch(`${API}/auth/session`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ session_id: sessionId }),
        });

        if (!response.ok) throw new Error("Auth failed");

        const data = await response.json();
        onAuthComplete(data.user);
        window.history.replaceState({}, document.title, "/");
      } catch (error) {
        console.error("Auth error:", error);
        window.location.href = "/";
      }
    };

    processSession();
  }, [onAuthComplete]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <Card>
        <CardContent className="p-8">
          <p>Completing authentication...</p>
        </CardContent>
      </Card>
    </div>
  );
}

// =====================
// AUTH COMPONENTS
// =====================
function LoginForm({ onLogin, onSwitchToRegister }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.detail || "Login failed");
      }

      const data = await response.json();
      onLogin(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
    const redirectUrl = window.location.origin;
    window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
  };

  return (
    <Card className="w-full max-w-md" data-testid="login-form">
      <CardHeader>
        <CardTitle>Welcome Back</CardTitle>
        <CardDescription>Sign in to your LayerForge account</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          
          <div>
            <label className="text-sm font-medium">Email</label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              data-testid="login-email-input"
            />
          </div>
          <div>
            <label className="text-sm font-medium">Password</label>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              data-testid="login-password-input"
            />
          </div>
          <Button type="submit" className="w-full btn-primary" disabled={loading} data-testid="login-submit-btn">
            {loading ? "Signing in..." : "Sign In"}
          </Button>
        </form>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <Separator />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-white px-2 text-muted-foreground">Or</span>
          </div>
        </div>

        <Button
          variant="outline"
          className="w-full"
          onClick={handleGoogleLogin}
          data-testid="google-login-btn"
        >
          <img
            src="https://www.google.com/favicon.ico"
            alt="Google"
            className="w-4 h-4 mr-2"
          />
          Continue with Google
        </Button>

        <p className="text-center text-sm">
          Don't have an account?{" "}
          <button
            onClick={onSwitchToRegister}
            className="text-orange-600 hover:underline"
          >
            Sign up
          </button>
        </p>
      </CardContent>
    </Card>
  );
}

function RegisterForm({ onRegister, onSwitchToLogin }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name, email, password, role: "customer" }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.detail || "Registration failed");
      }

      const data = await response.json();
      onRegister(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md" data-testid="register-form">
      <CardHeader>
        <CardTitle>Create Account</CardTitle>
        <CardDescription>Join LayerForge as a customer</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <div>
            <label className="text-sm font-medium">Full Name</label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="John Doe"
              required
              data-testid="register-name-input"
            />
          </div>
          <div>
            <label className="text-sm font-medium">Email</label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              data-testid="register-email-input"
            />
          </div>
          <div>
            <label className="text-sm font-medium">Password</label>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              minLength={6}
              data-testid="register-password-input"
            />
          </div>
          <Button type="submit" className="w-full btn-primary" disabled={loading} data-testid="register-submit-btn">
            {loading ? "Creating account..." : "Sign Up"}
          </Button>
        </form>

        <p className="text-center text-sm">
          Already have an account?{" "}
          <button onClick={onSwitchToLogin} className="text-orange-600 hover:underline">
            Sign in
          </button>
        </p>
      </CardContent>
    </Card>
  );
}

// =====================
// MAIN APP
// =====================
function App() {
  // Check for auth callback
  if (window.location.hash?.includes("session_id=")) {
    return <AuthCallback onAuthComplete={(user) => {
      setCurrentUser(user);
      setIsAuthenticated(true);
    }} />;
  }

  const [isAuthenticated, setIsAuthenticated] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [authView, setAuthView] = useState("login"); // login, register

  // App state
  const [step, setStep] = useState("creators");
  const [creators, setCreators] = useState([]);
  const [selectedCreator, setSelectedCreator] = useState(null);
  const [allJobs, setAllJobs] = useState([]);
  const [galleryItems, setGalleryItems] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [activeRatingId, setActiveRatingId] = useState(null);
  const [fileError, setFileError] = useState(null);
  const [editingProfile, setEditingProfile] = useState(false);
  const [creatorApplication, setCreatorApplication] = useState(null);
  const [pendingCreators, setPendingCreators] = useState([]);
  
  // Filters
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [materialFilter, setMaterialFilter] = useState("all");

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");

  // Request form state
  const [request, setRequest] = useState({
    description: "",
    length: "",
    width: "",
    height: "",
    material: "PLA",
    file: null,
  });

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

  // Load creators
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
  }, [isAuthenticated, currentUser]);

  const loadCreators = async () => {
    try {
      const response = await fetch(`${API}/creators`, {
        credentials: "include",
      });
      if (response.ok) {
        const data = await response.json();
        setCreators(data);
      }
    } catch (error) {
      console.error("Failed to load creators:", error);
    }
  };

  const loadJobs = async () => {
    try {
      const response = await fetch(`${API}/jobs`, {
        credentials: "include",
      });
      if (response.ok) {
        const data = await response.json();
        setAllJobs(data);
      }
    } catch (error) {
      console.error("Failed to load jobs:", error);
    }
  };

  const loadGallery = async () => {
    try {
      const response = await fetch(`${API}/gallery`, {
        credentials: "include",
      });
      if (response.ok) {
        const data = await response.json();
        setGalleryItems(data);
      }
    } catch (error) {
      console.error("Failed to load gallery:", error);
    }
  };

  const loadCreatorApplication = async () => {
    try {
      const response = await fetch(`${API}/creators/my-application`, {
        credentials: "include",
      });
      if (response.ok) {
        const data = await response.json();
        setCreatorApplication(data);
      }
    } catch (error) {
      console.error("Failed to load application:", error);
    }
  };

  const loadPendingCreators = async () => {
    try {
      const response = await fetch(`${API}/creators/pending`, {
        credentials: "include",
      });
      if (response.ok) {
        const data = await response.json();
        setPendingCreators(data);
      }
    } catch (error) {
      console.error("Failed to load pending creators:", error);
    }
  };

  const handleLogin = (user) => {
    setCurrentUser(user);
    setIsAuthenticated(true);
  };

  const handleRegister = (user) => {
    setCurrentUser(user);
    setIsAuthenticated(true);
  };

  const handleLogout = async () => {
    try {
      await fetch(`${API}/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
    } catch (error) {
      console.error("Logout error:", error);
    }
    setCurrentUser(null);
    setIsAuthenticated(false);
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
        const updatedUser = await response.json();
        setCurrentUser(updatedUser);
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
        body: JSON.stringify({
          creator_id: creatorId,
          action,
          admin_notes: notes,
        }),
      });

      if (response.ok) {
        await loadPendingCreators();
        alert(`Creator ${action}d successfully!`);
      }
    } catch (error) {
      console.error("Approval error:", error);
    }
  };

  // Computed values
  const priceEstimate = useMemo(
    () => calcPrice(request.length, request.width, request.height, request.material),
    [request]
  );

  const exceedsBuildVolume =
    Number(request.length) > BUILD_VOLUME.length ||
    Number(request.width) > BUILD_VOLUME.width ||
    Number(request.height) > BUILD_VOLUME.height;

  const sizeIncomplete = !request.length || !request.width || !request.height;

  // File handler
  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const ext = file.name.split(".").pop()?.toLowerCase();
    if (!ext || !["stl", "obj", "3mf"].includes(ext)) {
      setFileError("Unsupported file type. Use STL, OBJ, or 3MF");
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      setFileError("File too large. Max 50MB");
      return;
    }

    setFileError(null);
    setRequest({ ...request, file: { name: file.name, size: file.size } });
  };

  // Job handlers
  const submitRequest = async () => {
    if (!selectedCreator) return;

    try {
      const response = await fetch(`${API}/jobs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          creator_id: selectedCreator.creator_id,
          description: request.description,
          dimensions: {
            length: Number(request.length),
            width: Number(request.width),
            height: Number(request.height),
          },
          material: request.material,
          file_url: request.file?.name,
        }),
      });

      if (response.ok) {
        setRequest({
          description: "",
          length: "",
          width: "",
          height: "",
          material: "PLA",
          file: null,
        });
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

      if (response.ok) {
        await loadJobs();
      }
    } catch (error) {
      console.error("Failed to update status:", error);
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

      if (response.ok) {
        await loadJobs();
      }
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
        body: JSON.stringify({
          job_id: activeRatingId,
          ...rating,
        }),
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

  const handleJobReview = async (jobId, action, message, adjustedPrice) => {
    try {
      const response = await fetch(`${API}/jobs/${jobId}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          action,
          response_message: message,
          adjusted_price: adjustedPrice,
        }),
      });

      if (response.ok) {
        await loadJobs();
      }
    } catch (error) {
      console.error("Review error:", error);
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
      const pollPaymentStatus = async () => {
        let attempts = 0;
        const maxAttempts = 5;

        const poll = async () => {
          if (attempts >= maxAttempts) return;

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
      };

      pollPaymentStatus();
    }
  }, [isAuthenticated]);

  // Show loading while checking auth
  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card>
          <CardContent className="p-8">
            <p>Loading...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Show auth forms if not authenticated
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6" style={{
        background: 'linear-gradient(135deg, #1a2332 0%, #2f5a9d 50%, #ff6b35 100%)'
      }}>
        <div className="space-y-6 w-full max-w-md">
          <div className="text-center">
            <h1 className="text-5xl font-extrabold text-white mb-2" style={{
              textShadow: '0 4px 12px rgba(255, 107, 53, 0.3)'
            }}>
              LAYERFORGE
            </h1>
            <p className="text-steel-100" style={{ color: '#e9ecef' }}>Premium 3D Printing Marketplace</p>
          </div>

          {authView === "login" ? (
            <LoginForm onLogin={handleLogin} onSwitchToRegister={() => setAuthView("register")} />
          ) : (
            <RegisterForm
              onRegister={handleRegister}
              onSwitchToLogin={() => setAuthView("login")}
            />
          )}
        </div>
      </div>
    );
  }

  // Main authenticated app
  return (
    <div className="min-h-screen" style={{
      background: 'linear-gradient(135deg, #e8edf5 0%, #f8f9fa 50%, #fff4ed 100%)'
    }}>
      <div className="max-w-4xl mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="layerforge-logo">LAYERFORGE</div>
          <p className="layerforge-logo-sub">Premium 3D Printing Marketplace</p>

          <Card className="bg-white/50 backdrop-blur">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {currentUser.picture ? (
                    <img
                      src={currentUser.picture}
                      alt={currentUser.name}
                      className="w-10 h-10 rounded-full"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
                      <User className="w-5 h-5 text-orange-600" />
                    </div>
                  )}
                  <div className="text-left">
                    <p className="font-semibold">{currentUser.name}</p>
                    <p className="text-xs text-slate-500 capitalize">{currentUser.role}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {currentUser.role === "customer" && creatorApplication?.status === "none" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setStep("apply-creator")}
                      className="text-orange-600 border-orange-300"
                      data-testid="become-creator-btn"
                    >
                      <Package className="w-4 h-4 mr-1" />
                      Become a Creator
                    </Button>
                  )}
                  {currentUser.role === "customer" && creatorApplication?.status === "pending" && (
                    <Badge variant="outline" className="text-amber-600">
                      Creator App Pending
                    </Badge>
                  )}
                  <Badge variant="outline">{myJobs.length} Jobs</Badge>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setStep("profile")}
                    data-testid="profile-btn"
                  >
                    <User className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleLogout}
                    data-testid="logout-btn"
                  >
                    <LogOut className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Navigation */}
        <div className="flex gap-2 justify-center">
          <Button
            variant={step === "creators" ? "default" : "outline"}
            onClick={() => setStep("creators")}
            data-testid="nav-marketplace-btn"
          >
            <Home className="w-4 h-4 mr-1" />
            Marketplace
          </Button>
          {currentUser.role !== "admin" && (
            <Button
              variant={step === "track" ? "default" : "outline"}
              onClick={() => setStep("track")}
              data-testid="nav-track-btn"
            >
              <Package className="w-4 h-4 mr-1" />
              My Jobs
            </Button>
          )}
          <Button
            variant={step === "gallery" ? "default" : "outline"}
            onClick={() => setStep("gallery")}
            data-testid="nav-gallery-btn"
          >
            <Camera className="w-4 h-4 mr-1" />
            Gallery
          </Button>
          {currentUser.role === "admin" && (
            <Button
              variant={step === "pending-creators" ? "default" : "outline"}
              onClick={() => setStep("pending-creators")}
              data-testid="nav-pending-btn"
            >
              <User className="w-4 h-4 mr-1" />
              Pending ({pendingCreators.length})
            </Button>
          )}
        </div>

        {/* Creator Dashboard */}
        {currentUser.role === "creator" && step === "creators" && (
          <Card data-testid="creator-dashboard">
            <CardHeader>
              <CardTitle>Creator Dashboard</CardTitle>
              <CardDescription>Manage your print jobs</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {myJobs.length === 0 ? (
                <p className="text-center text-slate-500 py-8">No active jobs yet</p>
              ) : (
                myJobs.map((job) => (
                  <Card key={job.job_id} className="bg-slate-50">
                    <CardContent className="p-4 space-y-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-semibold">Job #{job.job_id}</p>
                          <p className="text-sm text-slate-600">{job.description}</p>
                          <p className="text-lg font-bold text-orange-600 mt-1">${job.price}</p>
                        </div>
                        <Badge className={getStatusColor(job.status)}>
                          {getStatusIcon(job.status)}
                          <span className="ml-1">{job.status}</span>
                        </Badge>
                      </div>
                      
                      {/* Review Panel for Pending Review */}
                      {job.status === "Pending Review" && (
                        <div className="border-t pt-3 space-y-2">
                          <p className="text-sm font-semibold">Review this request:</p>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              className="flex-1 bg-green-600 hover:bg-green-700"
                              onClick={() => handleJobReview(job.job_id, "accept", "I can do this!", null)}
                            >
                              Accept
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              className="flex-1"
                              onClick={() => handleJobReview(job.job_id, "reject", "Sorry, I cannot fulfill this request", null)}
                            >
                              Reject
                            </Button>
                          </div>
                        </div>
                      )}
                      
                      <Separator />
                      
                      {/* Status Update for In Progress Jobs */}
                      {job.status !== "Pending Review" && job.status !== "Awaiting Payment" && (
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-slate-600">Update Status:</span>
                          <Select
                            disabled={NEXT_STATES[job.status]?.length === 0}
                            onValueChange={(v) => updateJobStatus(job.job_id, v)}
                          >
                            <SelectTrigger className="w-44">
                              <SelectValue placeholder="Select..." />
                            </SelectTrigger>
                            <SelectContent>
                              {(NEXT_STATES[job.status] || []).map((next) => (
                                <SelectItem key={next} value={next}>
                                  {next}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      )}
                      
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setActiveChatId(job.job_id)}
                        className="w-full"
                      >
                        <MessageCircle className="w-4 h-4 mr-1" />
                        Message Customer
                      </Button>
                    </CardContent>
                  </Card>
                ))
              )}
            </CardContent>
          </Card>
        )}

        {/* Marketplace (Customer) */}
        {step === "creators" && currentUser.role === "customer" && (
          <div className="space-y-4">
            {/* Search and Filters */}
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  placeholder="Search creators..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="search-creators-input"
                />
              </div>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="functional">Functional Parts</SelectItem>
                  <SelectItem value="artistic">Artistic</SelectItem>
                  <SelectItem value="miniatures">Miniatures</SelectItem>
                  <SelectItem value="prototyping">Prototyping</SelectItem>
                  <SelectItem value="architectural">Architectural</SelectItem>
                  <SelectItem value="props">Props & Cosplay</SelectItem>
                  <SelectItem value="educational">Educational</SelectItem>
                  <SelectItem value="medical">Medical</SelectItem>
                </SelectContent>
              </Select>
              <Select value={materialFilter} onValueChange={setMaterialFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Material" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Materials</SelectItem>
                  <SelectItem value="PLA">PLA</SelectItem>
                  <SelectItem value="PLA-CF">PLA-CF</SelectItem>
                  <SelectItem value="PETG">PETG</SelectItem>
                  <SelectItem value="ABS">ABS</SelectItem>
                  <SelectItem value="TPU">TPU</SelectItem>
                  <SelectItem value="Nylon">Nylon</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Card data-testid="creator-marketplace">
              <CardHeader>
                <CardTitle>Available Creators</CardTitle>
                <CardDescription>Choose a trusted 3D printing service</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {creators.length === 0 ? (
                  <p className="text-center text-slate-500 py-8">No creators available</p>
                ) : (
                  creators.map((c) => (
                    <Card key={c.creator_id} className="card-steel">
                      <CardContent className="p-4 space-y-3">
                        <div className="flex justify-between items-start">
                          <div className="flex items-center gap-3">
                            {c.picture ? (
                              <img src={c.picture} alt={c.name} className="w-12 h-12 rounded-full profile-pic-border" />
                            ) : (
                              <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center profile-pic-border">
                                <User className="w-6 h-6 text-orange-600" />
                              </div>
                            )}
                            <div className="flex-1">
                              <p className="font-bold text-lg" style={{ color: 'var(--navy-deep)' }}>{c.name}</p>
                              <div className="flex items-center gap-1 text-sm">
                                <Star className="w-4 h-4 fill-orange-500 text-orange-500" />
                                <span className="font-semibold">
                                  {c.avg_rating ? c.avg_rating.toFixed(1) : "New"}
                                </span>
                                <span className="text-steel-600">({c.ratings.length} reviews)</span>
                              </div>
                              {c.specialty && (
                                <p className="text-xs text-steel-600 mt-1">{c.specialty}</p>
                              )}
                            </div>
                          </div>
                          <Badge variant="outline" className="text-xs">
                            {c.years_experience ? `${c.years_experience} yrs` : "New"}
                          </Badge>
                        </div>

                        {/* Categories */}
                        {c.categories && c.categories.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {c.categories.slice(0, 3).map((cat) => (
                              <Badge key={cat} variant="secondary" className="text-xs">
                                {cat}
                              </Badge>
                            ))}
                            {c.categories.length > 3 && (
                              <Badge variant="secondary" className="text-xs">
                                +{c.categories.length - 3}
                              </Badge>
                            )}
                          </div>
                        )}

                        {/* Materials */}
                        <div className="text-xs">
                          <span className="font-semibold text-steel-700">Materials:</span>{" "}
                          <span className="text-steel-600">
                            {c.materials?.join(", ") || "PLA, PLA-CF"}
                          </span>
                        </div>

                        <Button
                          className="w-full btn-primary"
                          onClick={() => {
                            setSelectedCreator(c);
                            setStep("request");
                          }}
                          data-testid={`select-creator-${c.creator_id}-btn`}
                        >
                          Request Print
                        </Button>
                      </CardContent>
                    </Card>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* Request Form */}
        {step === "request" && selectedCreator && currentUser.role === "customer" && (
          <Card data-testid="request-form">
            <CardHeader>
              <CardTitle>Submit Print Request</CardTitle>
              <CardDescription>to {selectedCreator.name}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium">Description</label>
                <Textarea
                  placeholder="Describe what you need printed..."
                  value={request.description}
                  onChange={(e) => setRequest({ ...request, description: e.target.value })}
                  rows={3}
                  data-testid="request-description-input"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Dimensions (mm)</label>
                <div className="grid grid-cols-3 gap-2 mt-1">
                  <Input
                    type="number"
                    placeholder="Length"
                    value={request.length}
                    onChange={(e) => setRequest({ ...request, length: e.target.value })}
                    data-testid="request-length-input"
                  />
                  <Input
                    type="number"
                    placeholder="Width"
                    value={request.width}
                    onChange={(e) => setRequest({ ...request, width: e.target.value })}
                    data-testid="request-width-input"
                  />
                  <Input
                    type="number"
                    placeholder="Height"
                    value={request.height}
                    onChange={(e) => setRequest({ ...request, height: e.target.value })}
                    data-testid="request-height-input"
                  />
                </div>
                {exceedsBuildVolume && (
                  <p className="text-sm text-red-600 mt-1">
                    ⚠️ Exceeds build volume ({BUILD_VOLUME.length}×{BUILD_VOLUME.width}×
                    {BUILD_VOLUME.height}mm)
                  </p>
                )}
              </div>
              <div>
                <label className="text-sm font-medium">Material</label>
                <Select
                  value={request.material}
                  onValueChange={(v) => setRequest({ ...request, material: v })}
                >
                  <SelectTrigger data-testid="request-material-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PLA">PLA (Standard)</SelectItem>
                    <SelectItem value="PLA-CF">PLA-CF (Carbon Fiber)</SelectItem>
                    <SelectItem value="OTHER">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium">Upload 3D File (Optional)</label>
                <p className="text-xs text-slate-500 mb-1">
                  You can upload a file now or discuss details with the creator first
                </p>
                <Input
                  type="file"
                  accept=".stl,.obj,.3mf"
                  onChange={handleFile}
                  className="mt-1"
                  data-testid="request-file-input"
                />
                {fileError && <p className="text-sm text-red-600 mt-1">{fileError}</p>}
                {request.file && (
                  <div className="flex items-center gap-2 mt-2 text-sm text-green-600">
                    <Upload className="w-4 h-4" />
                    {request.file.name}
                  </div>
                )}
              </div>
              <Separator />
              <div className="bg-orange-50 p-4 rounded-lg" style={{
                background: 'linear-gradient(135deg, var(--glow-50) 0%, var(--orange-50) 100%)',
                border: '2px solid var(--orange-200)'
              }}>
                <div className="flex justify-between items-center">
                  <span className="font-semibold" style={{ color: 'var(--navy-deep)' }}>Estimated Price:</span>
                  <span className="text-2xl font-bold text-orange-600">${priceEstimate}</span>
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  className="flex-1 btn-primary"
                  disabled={
                    exceedsBuildVolume || sizeIncomplete || !request.description
                  }
                  onClick={submitRequest}
                  data-testid="submit-request-btn"
                >
                  Submit Request
                </Button>
                <Button variant="outline" onClick={() => setStep("creators")}>
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Job Tracking */}
        {step === "track" && (
          <div className="space-y-4">
            {/* Filters */}
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  placeholder="Search jobs..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="search-jobs-input"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="Pending">Pending</SelectItem>
                  <SelectItem value="In Queue">In Queue</SelectItem>
                  <SelectItem value="Printing">Printing</SelectItem>
                  <SelectItem value="Shipped">Shipped</SelectItem>
                  <SelectItem value="Delivered">Delivered</SelectItem>
                </SelectContent>
              </Select>
              <Select value={paymentFilter} onValueChange={setPaymentFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Payment" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Payments</SelectItem>
                  <SelectItem value="unpaid">Unpaid</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Card data-testid="job-tracking">
              <CardHeader>
                <CardTitle>My Jobs ({myJobs.length})</CardTitle>
                <CardDescription>Track your print requests</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {myJobs.length === 0 ? (
                  <p className="text-center text-slate-500 py-8">No jobs match your filters</p>
                ) : (
                  myJobs.map((job) => (
                    <Card key={job.job_id} className="bg-slate-50">
                      <CardContent className="p-4 space-y-3">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <p className="font-semibold">Job #{job.job_id}</p>
                              <Badge className={getStatusColor(job.status)}>
                                {getStatusIcon(job.status)}
                                <span className="ml-1">{job.status}</span>
                              </Badge>
                              {job.payment_status === "paid" && (
                                <Badge className="bg-green-100 text-green-800">
                                  <CreditCard className="w-3 h-3 mr-1" />
                                  Paid
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-slate-600 mt-1">{job.description}</p>
                            <p className="text-xs text-slate-500">
                              {job.dimensions.length}×{job.dimensions.width}×{job.dimensions.height}mm •{" "}
                              {job.material}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-xl font-bold text-orange-600">${job.price}</p>
                          </div>
                        </div>
                        <Separator />
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setActiveChatId(job.job_id)}
                            className="flex-1"
                            data-testid={`open-chat-${job.job_id}-btn`}
                          >
                            <MessageCircle className="w-4 h-4 mr-1" />
                            Message ({job.messages?.length || 0})
                          </Button>
                          {currentUser.role === "customer" &&
                            job.status === "Awaiting Payment" &&
                            job.payment_status === "unpaid" && (
                              <Button
                                size="sm"
                                className="flex-1 bg-green-600 hover:bg-green-700"
                                onClick={() => handlePayment(job.job_id)}
                                data-testid={`pay-job-${job.job_id}-btn`}
                              >
                                <CreditCard className="w-4 h-4 mr-1" />
                                Pay Now
                              </Button>
                            )}
                          {currentUser.role === "customer" &&
                            job.status === "Delivered" &&
                            !job.rating && (
                              <Button
                                size="sm"
                                onClick={() => setActiveRatingId(job.job_id)}
                                className="flex-1 bg-orange-600 hover:bg-orange-700"
                                data-testid={`rate-job-${job.job_id}-btn`}
                              >
                                <Star className="w-4 h-4 mr-1" />
                                Rate
                              </Button>
                            )}
                          {job.rating && (
                            <Badge variant="outline" className="flex items-center gap-1">
                              <Star className="w-3 h-3 fill-orange-500 text-orange-500" />
                              Rated
                            </Badge>
                          )}
                        </div>
                        {activeRatingId === job.job_id && (
                          <RatingForm
                            onSubmit={submitRating}
                            onCancel={() => setActiveRatingId(null)}
                          />
                        )}
                      </CardContent>
                    </Card>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* Gallery */}
        {step === "gallery" && (
          <Card data-testid="gallery">
            <CardHeader>
              <CardTitle>Print Gallery</CardTitle>
              <CardDescription>Showcase of completed 3D prints from our community</CardDescription>
            </CardHeader>
            <CardContent>
              {galleryItems.length === 0 ? (
                <p className="text-center text-slate-500 py-8">No completed prints with photos yet</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {galleryItems.map((item) => (
                    <Card key={item.job_id} className="overflow-hidden">
                      <CardContent className="p-0">
                        {item.photos && item.photos.length > 0 && (
                          <div className="aspect-square bg-slate-100 flex items-center justify-center">
                            <img
                              src={item.photos[0]}
                              alt={item.description}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                        <div className="p-4 space-y-2">
                          <p className="font-semibold">{item.description}</p>
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <span>{item.material}</span>
                            <span>•</span>
                            <span>
                              {item.dimensions.length}×{item.dimensions.width}×{item.dimensions.height}mm
                            </span>
                          </div>
                          {item.rating && (
                            <div className="flex items-center gap-1">
                              <Star className="w-4 h-4 fill-orange-500 text-orange-500" />
                              <span className="text-sm font-semibold">
                                {((item.rating.quality + item.rating.speed + item.rating.pricing) / 3).toFixed(1)}
                              </span>
                            </div>
                          )}
                          <div className="flex items-center gap-2 text-xs text-slate-500 pt-2 border-t">
                            <span>By {item.creator?.name}</span>
                            {item.customer && (
                              <>
                                <span>•</span>
                                <span>For {item.customer.name}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Creator Application Form */}
        {step === "apply-creator" && currentUser.role === "customer" && (
          <CreatorApplicationForm
            onSubmit={submitCreatorApplication}
            onCancel={() => setStep("creators")}
          />
        )}

        {/* Pending Creator Approvals (Admin) */}
        {step === "pending-creators" && currentUser.role === "admin" && (
          <Card data-testid="pending-creators">
            <CardHeader>
              <CardTitle>Pending Creator Applications</CardTitle>
              <CardDescription>Review and approve creator applications</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {pendingCreators.length === 0 ? (
                <p className="text-center text-slate-500 py-8">No pending applications</p>
              ) : (
                pendingCreators.map((creator) => (
                  <Card key={creator.user_id} className="bg-slate-50">
                    <CardContent className="p-4 space-y-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-bold text-lg">{creator.name}</p>
                          <p className="text-sm text-slate-600">{creator.email}</p>
                        </div>
                        <Badge variant="outline" className="text-amber-600">Pending</Badge>
                      </div>

                      <Separator />

                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="font-semibold">Specialty:</p>
                          <p className="text-slate-600">{creator.specialty}</p>
                        </div>
                        <div>
                          <p className="font-semibold">Experience:</p>
                          <p className="text-slate-600">{creator.years_experience} years</p>
                        </div>
                      </div>

                      <div className="text-sm">
                        <p className="font-semibold">Printers:</p>
                        <p className="text-slate-600">{creator.printer_models?.join(", ")}</p>
                      </div>

                      <div className="text-sm">
                        <p className="font-semibold">Materials:</p>
                        <p className="text-slate-600">{creator.available_materials?.join(", ")}</p>
                      </div>

                      <div className="text-sm">
                        <p className="font-semibold">Categories:</p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {creator.categories?.map((cat) => (
                            <Badge key={cat} variant="secondary" className="text-xs">
                              {cat}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      <div className="text-sm">
                        <p className="font-semibold">Why Creator:</p>
                        <p className="text-slate-600">{creator.why_creator}</p>
                      </div>

                      {creator.sample_work && (
                        <div className="text-sm">
                          <p className="font-semibold">Sample Work:</p>
                          <a
                            href={creator.sample_work}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-orange-600 hover:underline"
                          >
                            {creator.sample_work}
                          </a>
                        </div>
                      )}

                      <Separator />

                      <div className="flex gap-2">
                        <Button
                          className="flex-1 bg-green-600 hover:bg-green-700"
                          onClick={() => approveCreator(creator.user_id, "approve", "")}
                        >
                          <CheckCircle className="w-4 h-4 mr-1" />
                          Approve
                        </Button>
                        <Button
                          variant="destructive"
                          className="flex-1"
                          onClick={() => approveCreator(creator.user_id, "reject", "")}
                        >
                          Reject
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </CardContent>
          </Card>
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

// Rating Form Component
function RatingForm({ onSubmit, onCancel }) {
  const [rating, setRating] = useState({ quality: 5, speed: 5, pricing: 5 });

  return (
    <div className="space-y-3 border rounded-lg p-4 bg-slate-50" data-testid="rating-form">
      <h3 className="font-semibold text-sm">Rate this job</h3>
      {["quality", "speed", "pricing"].map((key) => (
        <div key={key} className="flex items-center gap-3">
          <label className="w-20 capitalize text-sm">{key}</label>
          <Select
            value={String(rating[key])}
            onValueChange={(v) => setRating({ ...rating, [key]: Number(v) })}
          >
            <SelectTrigger className="w-24">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[1, 2, 3, 4, 5].map((n) => (
                <SelectItem key={n} value={String(n)}>
                  {"⭐".repeat(n)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ))}
      <div className="flex gap-2">
        <Button size="sm" onClick={() => onSubmit(rating)} data-testid="submit-rating-btn">
          Submit Rating
        </Button>
        <Button size="sm" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </div>
  );
}

// Messaging Panel Component
function MessagingPanel({ job, currentUser, onSendMessage, onClose }) {
  const [newMessage, setNewMessage] = useState("");

  const handleSend = () => {
    if (newMessage.trim()) {
      onSendMessage(newMessage);
      setNewMessage("");
    }
  };

  return (
    <Card data-testid="messaging-panel">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <MessageCircle className="w-5 h-5" />
          Messages - Job #{job.job_id}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-2 max-h-64 overflow-y-auto bg-slate-50 p-3 rounded">
          {!job.messages || job.messages.length === 0 ? (
            <p className="text-sm text-slate-500">No messages yet</p>
          ) : (
            job.messages.map((m, i) => (
              <div
                key={i}
                className={`p-2 rounded ${
                  m.sender_id === currentUser.user_id ? "bg-orange-100 ml-8" : "bg-white mr-8"
                }`}
              >
                <p className="text-xs font-semibold text-slate-600 capitalize">{m.sender_role}</p>
                <p className="text-sm">{m.text}</p>
              </div>
            ))
          )}
        </div>
        <div className="flex gap-2">
          <Input
            placeholder="Type your message..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            data-testid="message-input"
          />
          <Button onClick={handleSend} data-testid="send-message-btn">
            Send
          </Button>
        </div>
        <Button variant="outline" onClick={onClose} className="w-full">
          Close
        </Button>
      </CardContent>
    </Card>
  );
}

// Profile Page Component
function ProfilePage({ user, editing, onEdit, onCancel, onSave }) {
  const [formData, setFormData] = useState({
    name: user.name || "",
    bio: user.bio || "",
    location: user.location || "",
    phone: user.phone || "",
    website: user.website || "",
    background: user.background || "",
    intended_use: user.intended_use || "",
    favorite_prints: user.favorite_prints?.join(", ") || "",
    preferred_printer: user.preferred_printer || "",
    preferred_filament: user.preferred_filament || "",
    specialty: user.specialty || "",
    years_experience: user.years_experience || "",
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const submitData = {
      ...formData,
      favorite_prints: formData.favorite_prints.split(",").map(s => s.trim()).filter(Boolean),
      years_experience: formData.years_experience ? parseInt(formData.years_experience) : null,
    };
    onSave(submitData);
  };

  if (editing) {
    return (
      <Card data-testid="profile-edit">
        <CardHeader>
          <CardTitle>Edit Profile</CardTitle>
          <CardDescription>Update your information</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Full Name</label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="John Doe"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Location</label>
                <Input
                  value={formData.location}
                  onChange={(e) => setFormData({...formData, location: e.target.value})}
                  placeholder="San Francisco, CA"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Phone</label>
                <Input
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  placeholder="+1 (555) 123-4567"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Website</label>
                <Input
                  value={formData.website}
                  onChange={(e) => setFormData({...formData, website: e.target.value})}
                  placeholder="https://mysite.com"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium">Bio</label>
              <Textarea
                value={formData.bio}
                onChange={(e) => setFormData({...formData, bio: e.target.value})}
                placeholder="Tell us about yourself..."
                rows={3}
              />
            </div>

            <div>
              <label className="text-sm font-medium">Background</label>
              <Textarea
                value={formData.background}
                onChange={(e) => setFormData({...formData, background: e.target.value})}
                placeholder="Your experience with 3D printing, hobbies, interests..."
                rows={3}
              />
            </div>

            <div>
              <label className="text-sm font-medium">Intended Use</label>
              <Textarea
                value={formData.intended_use}
                onChange={(e) => setFormData({...formData, intended_use: e.target.value})}
                placeholder="Why you use LayerForge (prototyping, business, hobby, etc.)"
                rows={2}
              />
            </div>

            <div>
              <label className="text-sm font-medium">Favorite Prints</label>
              <Input
                value={formData.favorite_prints}
                onChange={(e) => setFormData({...formData, favorite_prints: e.target.value})}
                placeholder="Miniatures, functional parts, art pieces (comma separated)"
              />
              <p className="text-xs text-slate-500 mt-1">Enter items separated by commas</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Preferred Printer</label>
                <Input
                  value={formData.preferred_printer}
                  onChange={(e) => setFormData({...formData, preferred_printer: e.target.value})}
                  placeholder="Elegoo Centauri Carbon"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Preferred Filament</label>
                <Input
                  value={formData.preferred_filament}
                  onChange={(e) => setFormData({...formData, preferred_filament: e.target.value})}
                  placeholder="PLA, PLA-CF, PETG, etc."
                />
              </div>
            </div>

            {user.role === "creator" && (
              <>
                <div>
                  <label className="text-sm font-medium">Specialty</label>
                  <Input
                    value={formData.specialty}
                    onChange={(e) => setFormData({...formData, specialty: e.target.value})}
                    placeholder="Miniatures, functional parts, large prints, etc."
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Years of Experience</label>
                  <Input
                    type="number"
                    value={formData.years_experience}
                    onChange={(e) => setFormData({...formData, years_experience: e.target.value})}
                    placeholder="3"
                  />
                </div>
              </>
            )}

            <div className="flex gap-2">
              <Button type="submit" className="flex-1">Save Changes</Button>
              <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="profile-view">
      <CardHeader>
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-4">
            {user.picture ? (
              <img src={user.picture} alt={user.name} className="w-20 h-20 rounded-full" />
            ) : (
              <div className="w-20 h-20 rounded-full bg-orange-100 flex items-center justify-center">
                <User className="w-10 h-10 text-orange-600" />
              </div>
            )}
            <div>
              <CardTitle className="text-2xl">{user.name}</CardTitle>
              <p className="text-slate-600 capitalize">{user.role}</p>
              <p className="text-sm text-slate-500">{user.email}</p>
            </div>
          </div>
          <Button onClick={onEdit} data-testid="edit-profile-btn">
            Edit Profile
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {user.bio && (
          <div>
            <h3 className="font-semibold mb-2">Bio</h3>
            <p className="text-slate-600">{user.bio}</p>
          </div>
        )}

        <div className="grid grid-cols-2 gap-6">
          {user.location && (
            <div>
              <h3 className="font-semibold text-sm mb-1">Location</h3>
              <p className="text-slate-600">{user.location}</p>
            </div>
          )}
          {user.phone && (
            <div>
              <h3 className="font-semibold text-sm mb-1">Phone</h3>
              <p className="text-slate-600">{user.phone}</p>
            </div>
          )}
          {user.website && (
            <div>
              <h3 className="font-semibold text-sm mb-1">Website</h3>
              <a href={user.website} target="_blank" rel="noopener noreferrer" className="text-orange-600 hover:underline">
                {user.website}
              </a>
            </div>
          )}
        </div>

        {user.background && (
          <div>
            <h3 className="font-semibold mb-2">Background</h3>
            <p className="text-slate-600">{user.background}</p>
          </div>
        )}

        {user.intended_use && (
          <div>
            <h3 className="font-semibold mb-2">Intended Use</h3>
            <p className="text-slate-600">{user.intended_use}</p>
          </div>
        )}

        {user.favorite_prints && user.favorite_prints.length > 0 && (
          <div>
            <h3 className="font-semibold mb-2">Favorite Prints</h3>
            <div className="flex flex-wrap gap-2">
              {user.favorite_prints.map((print, i) => (
                <Badge key={i} variant="outline">{print}</Badge>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-6">
          {user.preferred_printer && (
            <div>
              <h3 className="font-semibold text-sm mb-1">Preferred Printer</h3>
              <p className="text-slate-600">{user.preferred_printer}</p>
            </div>
          )}
          {user.preferred_filament && (
            <div>
              <h3 className="font-semibold text-sm mb-1">Preferred Filament</h3>
              <p className="text-slate-600">{user.preferred_filament}</p>
            </div>
          )}
        </div>

        {user.role === "creator" && (
          <div className="border-t pt-6">
            <h3 className="font-semibold mb-4">Creator Information</h3>
            <div className="grid grid-cols-2 gap-6">
              {user.specialty && (
                <div>
                  <h3 className="font-semibold text-sm mb-1">Specialty</h3>
                  <p className="text-slate-600">{user.specialty}</p>
                </div>
              )}
              {user.years_experience && (
                <div>
                  <h3 className="font-semibold text-sm mb-1">Experience</h3>
                  <p className="text-slate-600">{user.years_experience} years</p>
                </div>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// Creator Application Form Component
function CreatorApplicationForm({ onSubmit, onCancel }) {
  const [formData, setFormData] = useState({
    specialty: "",
    years_experience: "",
    printer_models: "",
    available_materials: "",
    max_build_volume: { length: "", width: "", height: "" },
    categories: [],
    why_creator: "",
    sample_work: "",
  });

  const categories = [
    "functional", "artistic", "miniatures", "prototyping",
    "architectural", "props", "educational", "medical"
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      years_experience: parseInt(formData.years_experience),
      printer_models: formData.printer_models.split(",").map(s => s.trim()).filter(Boolean),
      available_materials: formData.available_materials.split(",").map(s => s.trim()).filter(Boolean),
      max_build_volume: {
        length: parseFloat(formData.max_build_volume.length),
        width: parseFloat(formData.max_build_volume.width),
        height: parseFloat(formData.max_build_volume.height),
      },
    });
  };

  const toggleCategory = (cat) => {
    if (formData.categories.includes(cat)) {
      setFormData({
        ...formData,
        categories: formData.categories.filter(c => c !== cat)
      });
    } else {
      setFormData({
        ...formData,
        categories: [...formData.categories, cat]
      });
    }
  };

  return (
    <Card data-testid="creator-application-form">
      <CardHeader>
        <CardTitle>Become a Creator</CardTitle>
        <CardDescription>
          Apply to offer 3D printing services on LayerForge
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Alert>
            <AlertDescription>
              Your application will be reviewed by our team. We'll notify you once approved!
            </AlertDescription>
          </Alert>

          <div>
            <label className="text-sm font-medium">Specialty *</label>
            <Input
              value={formData.specialty}
              onChange={(e) => setFormData({...formData, specialty: e.target.value})}
              placeholder="e.g., High-detail miniatures and figurines"
              required
            />
          </div>

          <div>
            <label className="text-sm font-medium">Years of Experience *</label>
            <Input
              type="number"
              value={formData.years_experience}
              onChange={(e) => setFormData({...formData, years_experience: e.target.value})}
              placeholder="3"
              required
              min="0"
            />
          </div>

          <div>
            <label className="text-sm font-medium">Your 3D Printers *</label>
            <Input
              value={formData.printer_models}
              onChange={(e) => setFormData({...formData, printer_models: e.target.value})}
              placeholder="Elegoo Centauri Carbon, Prusa i3 MK3 (comma separated)"
              required
            />
            <p className="text-xs text-slate-500 mt-1">List all your printers, separated by commas</p>
          </div>

          <div>
            <label className="text-sm font-medium">Available Materials *</label>
            <Input
              value={formData.available_materials}
              onChange={(e) => setFormData({...formData, available_materials: e.target.value})}
              placeholder="PLA, PLA-CF, PETG, ABS (comma separated)"
              required
            />
            <p className="text-xs text-slate-500 mt-1">Materials you can print with</p>
          </div>

          <div>
            <label className="text-sm font-medium">Maximum Build Volume (mm) *</label>
            <div className="grid grid-cols-3 gap-2 mt-1">
              <Input
                type="number"
                placeholder="Length"
                value={formData.max_build_volume.length}
                onChange={(e) => setFormData({
                  ...formData,
                  max_build_volume: {...formData.max_build_volume, length: e.target.value}
                })}
                required
              />
              <Input
                type="number"
                placeholder="Width"
                value={formData.max_build_volume.width}
                onChange={(e) => setFormData({
                  ...formData,
                  max_build_volume: {...formData.max_build_volume, width: e.target.value}
                })}
                required
              />
              <Input
                type="number"
                placeholder="Height"
                value={formData.max_build_volume.height}
                onChange={(e) => setFormData({
                  ...formData,
                  max_build_volume: {...formData.max_build_volume, height: e.target.value}
                })}
                required
              />
            </div>
            <p className="text-xs text-slate-500 mt-1">Your largest printer's build volume</p>
          </div>

          <div>
            <label className="text-sm font-medium">Categories (select all that apply) *</label>
            <div className="grid grid-cols-2 gap-2 mt-2">
              {categories.map((cat) => (
                <Button
                  key={cat}
                  type="button"
                  variant={formData.categories.includes(cat) ? "default" : "outline"}
                  onClick={() => toggleCategory(cat)}
                  className="justify-start capitalize"
                >
                  {cat}
                </Button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium">Why do you want to be a creator? *</label>
            <Textarea
              value={formData.why_creator}
              onChange={(e) => setFormData({...formData, why_creator: e.target.value})}
              placeholder="Tell us about your passion for 3D printing and why you want to offer services..."
              rows={4}
              required
            />
          </div>

          <div>
            <label className="text-sm font-medium">Sample Work (optional)</label>
            <Input
              value={formData.sample_work}
              onChange={(e) => setFormData({...formData, sample_work: e.target.value})}
              placeholder="https://portfolio.com or link to your work"
              type="url"
            />
          </div>

          <div className="flex gap-2">
            <Button type="submit" className="flex-1 btn-primary">
              Submit Application
            </Button>
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

export default App;