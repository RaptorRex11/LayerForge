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
- **Frontend**: React (CRA) + shadcn/ui + TailwindCSS — 18+ modular components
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
- 6-step onboarding wizard for newly approved creators
- Creator account merge on approval (single login)
- Mobile responsiveness improvements
- Marketplace filter: only shows onboarded creators

### Phase 4 - Public Creator Portfolio (March 22, 2026)
- **Public portfolio page** at `/#/creator/{creator_id}` — shareable URL, no auth required
- Displays: name, specialty, bio, stats, materials, equipment, categories, portfolio photos, ratings, bottom CTA
- **View Portfolio** button on marketplace creator cards
- **Share Portfolio** button on creator dashboard (copy link to clipboard)
- Admin marketplace view with portfolio links
- Mobile responsive down to 375px

## Key API Endpoints
- Auth: `/api/auth/register`, `/api/auth/login`, `/api/auth/session`, `/api/auth/me`, `/api/auth/logout`
- Users: `/api/users/profile` (PUT), `/api/users/{user_id}/profile` (GET)
- Creators: `/api/creators`, `/api/creators/apply`, `/api/creators/my-application`, `/api/creators/pending`, `/api/creators/approve`
- Onboarding: `/api/creators/onboarding` (POST), `/api/creators/onboarding/complete` (POST)
- Portfolio: `/api/creators/{creator_id}/portfolio` (GET, public)
- Jobs: `/api/jobs` (POST/GET), `/api/jobs/{id}/status`, `/api/jobs/{id}/review`, `/api/jobs/{id}/messages`, `/api/jobs/{id}/rating`, `/api/jobs/{id}/upload-photo`
- Payments: `/api/payments/checkout/session`, `/api/payments/checkout/status/{id}`, `/api/webhook/stripe`
- Files: `/api/upload/file`, `/api/files/{file_id}`
- Gallery: `/api/gallery`

## Database Collections
- `users`: User accounts with creator fields, onboarding_completed flag, sample_photos
- `user_sessions`: Auth session tokens
- `print_jobs`: Job records with status, messages, photos, ratings
- `payment_transactions`: Stripe payment records
- `files`: Uploaded file metadata (storage paths)

## Pending/Backlog Tasks

### P1 - Recommended Before Deployment
- Backend modularization (break server.py into route modules)
- Loading states and error handling improvements
- Email notifications for key events (optional)

### P2 - Post-Deployment Enhancements
- Real-time notifications (WebSocket)
- Creator subscription model
- Recommendation engine

### P3 - Future
- Advanced analytics dashboard
- Review/comment system enhancements

## Testing Summary
- **Iteration 1**: 19/19 tests = 100%
- **Iteration 2**: 33/33 tests = 100%
- **Iteration 3**: 44/44 tests = 100% (11 portfolio + 14 onboarding + 19 API)
- Reports: `/app/test_reports/iteration_{1,2,3}.json`
- Test files: `/app/backend/tests/test_api.py`, `test_onboarding.py`, `test_portfolio.py`

## Credentials
- Admin: raptorrex.11.lf@gmail.com / Lifefindsaway
- Test Creator: testcreator@example.com / testpass123 (user_7d83931d661f)
- Test Customer: test_customer_8311@example.com / testpass123
