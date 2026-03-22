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
- **Frontend**: React (CRA) + shadcn/ui + TailwindCSS — Modular component structure (~15 components)
- **Backend**: FastAPI (Python) + MongoDB (Motor async driver)
- **Auth**: JWT sessions + Emergent Google OAuth
- **Payments**: Stripe via emergentintegrations
- **Storage**: Emergent Object Storage for file uploads

## What's Been Implemented

### Phase 1 - Core Features (Previous Session)
- JWT + Google OAuth authentication
- Role-based access (customer/creator/admin)
- Creator application & approval workflow
- Job submission, review, payment flow (Stripe)
- Marketplace with creator browsing/filtering
- Gallery page, user profiles, admin panel
- Custom color scheme (Deep Navy, Steel Gray, Molten Orange, Warm Glow)

### Phase 2 - Logo, Refactoring, Storage (March 22, 2026)
- 3D Logo Integration (PNG with CSS 3D effects)
- Landing Page for non-authenticated visitors
- Frontend Refactoring: 2261-line App.js -> 15+ modular components
- Object Storage: Emergent Object Storage for real file uploads
- Photo Upload: Customers/creators can upload photos for gallery
- Bug Fix: Job status update endpoint (query param -> JSON body)

### Phase 3 - Creator Onboarding Wizard (March 22, 2026)
- **6-step onboarding wizard** for newly approved creators:
  1. Welcome & Overview
  2. Profile Setup (bio, specialty, turnaround time)
  3. Equipment & Materials (printers, materials, build volume)
  4. Service Categories (8 categories)
  5. Portfolio Photos (upload up to 6 sample photos)
  6. Review & Go Live (profile completion %)
- **Creator account merge**: When admin approves, creator data merges into customer account (single login)
- **Mobile responsiveness**: Header, navigation, and onboarding wizard responsive down to 375px
- **Marketplace filter**: Only shows creators who completed onboarding

## Key API Endpoints
- Auth: `/api/auth/register`, `/api/auth/login`, `/api/auth/session`, `/api/auth/me`, `/api/auth/logout`
- Users: `/api/users/profile` (PUT), `/api/users/{user_id}/profile` (GET)
- Creators: `/api/creators`, `/api/creators/apply`, `/api/creators/my-application`, `/api/creators/pending`, `/api/creators/approve`
- Onboarding: `/api/creators/onboarding` (POST), `/api/creators/onboarding/complete` (POST)
- Jobs: `/api/jobs` (POST/GET), `/api/jobs/{id}/status`, `/api/jobs/{id}/review`, `/api/jobs/{id}/messages`, `/api/jobs/{id}/rating`, `/api/jobs/{id}/upload-photo`
- Payments: `/api/payments/checkout/session`, `/api/payments/checkout/status/{id}`, `/api/webhook/stripe`
- Files: `/api/upload/file`, `/api/files/{file_id}`
- Gallery: `/api/gallery`

## Database Collections
- `users`: User accounts with creator fields, onboarding_completed flag
- `user_sessions`: Auth session tokens
- `print_jobs`: Job records with status, messages, photos, ratings
- `payment_transactions`: Stripe payment records
- `files`: Uploaded file metadata (storage paths)

## Pending/Backlog Tasks

### P1 - Recommended Before Deployment
- Backend modularization (break server.py into route modules)
- Loading states and error handling improvements
- Email notifications for key events (optional but nice)

### P2 - Post-Deployment Enhancements
- Real-time notifications (WebSocket) for job status updates
- Creator subscription model
- Recommendation engine for creator suggestions

### P3 - Future
- Advanced analytics dashboard for creators/admins
- Review/comment system enhancements

## Testing
- **Iteration 1**: 19/19 backend + all frontend = 100% pass
- **Iteration 2**: 33/33 backend + all frontend = 100% pass (14 onboarding + 19 API)
- Test reports: `/app/test_reports/iteration_1.json`, `/app/test_reports/iteration_2.json`
- Test files: `/app/backend/tests/test_api.py`, `/app/backend/tests/test_onboarding.py`

## Credentials
- Admin: raptorrex.11.lf@gmail.com / Lifefindsaway
- Test Creator: testcreator@example.com / testpass123
- Test Customer: test_customer_8311@example.com / testpass123
