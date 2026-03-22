# LayerForge - Product Requirements Document

## Original Problem Statement
LayerForge is a 3D printing marketplace application connecting customers with vetted 3D printing creators. Users provided initial React JSX files and requested a polished full-stack application with:
- Dual authentication (JWT + Google OAuth)
- Stripe payments
- Creator application/vetting system with admin approval
- Job workflow: Customer request -> Creator review -> Payment -> Print -> Delivery
- Gallery for showcasing completed prints
- Comprehensive user profiles
- Custom branding with provided logo and color scheme

## User Personas
- **Customer**: Submits print requests, browses creators, pays for jobs, rates completed work
- **Creator**: Reviews jobs, updates status, communicates with customers, uploads print photos
- **Admin** (raptorrex.11.lf@gmail.com): Approves/rejects creator applications, oversees all activity

## Core Architecture
- **Frontend**: React (CRA) + shadcn/ui + TailwindCSS — Modular component structure
- **Backend**: FastAPI (Python) + MongoDB (Motor async driver)
- **Auth**: JWT sessions + Emergent Google OAuth
- **Payments**: Stripe via emergentintegrations
- **Storage**: Emergent Object Storage for file uploads

## What's Been Implemented

### Phase 1 - Core Features (Previous Session)
- JWT + Google OAuth authentication
- Role-based access (customer/creator/admin)
- Creator application & approval workflow
- Job submission, review, payment flow
- Stripe checkout integration
- Marketplace with creator browsing/filtering
- Gallery page
- User profiles with edit capability
- Admin panel for creator approvals
- Custom color scheme (Deep Navy, Steel Gray, Molten Orange, Warm Glow)

### Phase 2 - Current Session (March 22, 2026)
- **3D Logo Integration**: User's PNG logo with CSS 3D effects (floating animation, hover tilt, glow pulse)
- **Landing Page**: Professional landing page for non-authenticated visitors with hero section, "How It Works" steps, feature cards, and CTAs
- **Frontend Refactoring**: Broke 2261-line monolithic App.js into 15+ modular components:
  - Auth: LoginForm, RegisterForm, AuthCallback
  - Layout: Header, Navigation
  - Pages: LandingPage, Marketplace, CreatorDashboard, RequestForm, JobTracking, Gallery, ProfilePage, CreatorApplicationForm, PendingCreators
  - Common: MessagingPanel, RatingForm
  - Shared: Logo3D, lib/constants
- **Object Storage**: Integrated Emergent Object Storage for real file uploads (3D models + photos)
- **Photo Upload**: Customers and creators can upload photos of completed prints
- **Bug Fix**: Fixed job status update endpoint (was expecting query param, now properly accepts JSON body)
- **Admin Setup**: Configured admin account with password hash

## Key API Endpoints
- Auth: `/api/auth/register`, `/api/auth/login`, `/api/auth/session`, `/api/auth/me`, `/api/auth/logout`
- Users: `/api/users/profile` (PUT), `/api/users/{user_id}/profile` (GET)
- Creators: `/api/creators`, `/api/creators/apply`, `/api/creators/my-application`, `/api/creators/pending`, `/api/creators/approve`
- Jobs: `/api/jobs` (POST/GET), `/api/jobs/{id}/status`, `/api/jobs/{id}/review`, `/api/jobs/{id}/messages`, `/api/jobs/{id}/rating`, `/api/jobs/{id}/upload-photo`
- Payments: `/api/payments/checkout/session`, `/api/payments/checkout/status/{id}`, `/api/webhook/stripe`
- Files: `/api/upload/file`, `/api/files/{file_id}`
- Gallery: `/api/gallery`

## Database Collections
- `users`: User accounts (customers, creators, admins)
- `user_sessions`: Auth session tokens
- `print_jobs`: Job records with status, messages, photos, ratings
- `payment_transactions`: Stripe payment records
- `files`: Uploaded file metadata (storage paths)

## Pending/Backlog Tasks

### P1 - Recommended Before Deployment
- Mobile responsiveness polish
- Loading states and error handling improvements
- Backend modularization (break server.py into route modules)

### P2 - Post-Deployment Enhancements
- Real-time notifications (WebSocket) for job status updates
- Email notifications for key events
- Creator subscription model
- Recommendation engine for creator suggestions

### P3 - Future
- Advanced analytics dashboard for creators/admins
- Review/comment system enhancements

## Testing
- All 19 backend API tests passing (100%)
- All frontend UI flows tested successfully (100%)
- Test report: `/app/test_reports/iteration_1.json`
- Test file: `/app/backend/tests/test_api.py`

## Credentials
- Admin: raptorrex.11.lf@gmail.com / Lifefindsaway
- Test Customer: test_customer_8311@example.com / testpass123
