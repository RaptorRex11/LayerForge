# 🔥 LayerForge V2.0 - Premium 3D Printing Marketplace

A comprehensive, production-ready 3D printing marketplace with dual authentication, Stripe payments, photo uploads, and advanced filtering.

## ✨ What's New in V2.0

### 🎉 Major Features Added

1. **Dual Authentication System**
   - ✅ JWT-based email/password authentication
   - ✅ Google OAuth via Emergent (one-click social login)
   - ✅ Secure session management (7-day sessions)
   - ✅ Role-based access control

2. **Stripe Payment Integration**
   - ✅ Secure checkout with Stripe
   - ✅ Credit card & crypto payments (USDC)
   - ✅ Real-time payment status
   - ✅ Transaction history
   - ✅ Webhook support

3. **Photo Upload System**
   - ✅ Profile pictures
   - ✅ Job reference images
   - ✅ Completed print photos
   - ✅ Base64 storage (S3-ready)

4. **Advanced Filtering & Search**
   - ✅ Search creators by name
   - ✅ Filter by material & rating
   - ✅ Search jobs by description/ID
   - ✅ Filter by status & payment
   - ✅ Multi-criteria filtering

## 🚀 Quick Start

### 1. Start All Services
```bash
sudo supervisorctl restart all
```

### 2. Seed Initial Data
```bash
/app/scripts/seed_data.sh
```

### 3. Access the App
Open your preview URL in a browser!

## 🧪 Test Accounts

After running the seed script, you'll have:

**Creator Account:**
- Email: `creator@layerforge.com`
- Can manage print jobs, update status, communicate with customers

**Customer Account:**
- Email: `john@example.com`
- Can browse creators, submit requests, make payments, rate jobs

**Or create new accounts:**
- Register through the UI
- Choose between Customer and Creator roles
- Or use Google OAuth for instant signup

## 📱 User Journeys

### Customer Journey
1. **Register/Login** → Email/password or Google OAuth
2. **Browse Creators** → Filter by rating, materials, search by name
3. **Submit Print Request** → Upload STL/OBJ/3MF file, enter dimensions
4. **Get Price Estimate** → Dynamic calculation based on volume & material
5. **Make Payment** → Secure Stripe checkout
6. **Track Progress** → Pending → In Queue → Printing → Shipped → Delivered
7. **Message Creator** → Real-time communication
8. **Rate Experience** → Quality, Speed, Pricing ratings

### Creator Journey
1. **Register as Creator** → Set up profile
2. **View Incoming Requests** → Dashboard with all jobs
3. **Update Job Status** → Progress through workflow stages
4. **Communicate** → Message customers
5. **Upload Photos** → Show completed prints
6. **Build Reputation** → Collect ratings

### Admin Journey
1. **Login as Admin** → Full platform access
2. **Monitor All Activity** → View all jobs and users
3. **Access All Conversations** → Moderation capabilities

## 💳 Payment Testing

### Test with Stripe
Use these test card numbers:
- **Success:** `4242 4242 4242 4242`
- **Declined:** `4000 0000 0000 0002`
- **3D Secure:** `4000 0027 6000 3184`

Any future date and any 3-digit CVC will work.

### Payment Flow
1. Submit print request
2. Click \"Pay Now\" button
3. Redirected to Stripe checkout
4. Complete payment
5. Automatically redirected back
6. Payment status updates in real-time

## 🔐 Authentication Options

### Option 1: Email/Password (JWT)
```javascript
// Register
POST /api/auth/register
{
  \"email\": \"user@example.com\",
  \"password\": \"securepassword\",
  \"name\": \"John Doe\",
  \"role\": \"customer\"
}

// Login
POST /api/auth/login
{
  \"email\": \"user@example.com\",
  \"password\": \"securepassword\"
}
```

### Option 2: Google OAuth (Emergent)
Click \"Continue with Google\" button - that's it!

## 🎨 Features Overview

### User Management
- Registration & Login (dual methods)
- Profile customization
- Profile picture upload
- Role-based permissions
- Session management

### Job Management
- Create print requests
- File upload (STL, OBJ, 3MF)
- Dynamic pricing
- Build volume validation
- Status tracking
- Photo attachments

### Creator Features
- Creator profiles with ratings
- Job management dashboard
- Status progression
- Customer communication
- Performance tracking

### Payment System
- Stripe integration
- Secure checkout
- Multiple payment methods
- Transaction tracking
- Webhook support

### Communication
- Real-time messaging
- Role-based chat
- Message history
- Unread indicators

### Search & Filtering
- Creator search
- Job search
- Multi-criteria filters
- Real-time results

## 📊 Database Collections

- **users** - User accounts with roles
- **user_sessions** - Active sessions
- **print_jobs** - Print requests with full details
- **payment_transactions** - Payment history

## 🔧 Configuration

### Backend Environment
```env
MONGO_URL=mongodb://localhost:27017
DB_NAME=test_database
STRIPE_API_KEY=sk_test_emergent
JWT_SECRET_KEY=your_secret_key
CORS_ORIGINS=*
```

### Frontend Environment
```env
REACT_APP_BACKEND_URL=https://your-app.com
```

## 🛠️ Tech Stack

**Frontend:**
- React 19
- Tailwind CSS
- shadcn/ui components
- Lucide icons

**Backend:**
- FastAPI
- Motor (async MongoDB)
- PyJWT
- emergentintegrations (Stripe)

**Database:**
- MongoDB

**Services:**
- Stripe (payments)
- Emergent Auth (Google OAuth)

## 📁 Project Structure

```
/app/
├── backend/
│   ├── server.py          # Main API with all endpoints
│   ├── .env               # Backend environment variables
│   └── requirements.txt   # Python dependencies
├── frontend/
│   ├── src/
│   │   └── App.js         # Main React application
│   ├── .env               # Frontend environment variables
│   └── package.json       # Node dependencies
├── scripts/
│   └── seed_data.sh       # Database seeding script
├── auth_testing.md        # Auth testing playbook
├── FEATURES_V2.md         # Detailed feature documentation
└── README.md              # This file
```

## 🧪 API Endpoints

### Authentication
```
POST   /api/auth/register      # Register with email/password
POST   /api/auth/login         # Login with email/password
POST   /api/auth/session       # Google OAuth session exchange
GET    /api/auth/me            # Get current user
POST   /api/auth/logout        # Logout
```

### Users
```
PUT    /api/users/profile           # Update profile
POST   /api/users/profile-picture  # Upload profile picture
```

### Creators
```
GET    /api/creators               # List creators (with filters)
GET    /api/creators/search?q=     # Search creators
```

### Jobs
```
POST   /api/jobs                   # Create print job
GET    /api/jobs                   # List jobs (with filters)
GET    /api/jobs/{id}              # Get specific job
PUT    /api/jobs/{id}/status       # Update job status
POST   /api/jobs/{id}/photos       # Add photos to job
POST   /api/jobs/{id}/messages     # Send message
POST   /api/jobs/{id}/rating       # Rate completed job
```

### Payments
```
POST   /api/payments/checkout/session        # Create checkout
GET    /api/payments/checkout/status/{id}    # Check payment status
POST   /api/webhook/stripe                   # Stripe webhooks
```

## 🎯 Key Features in Detail

### Dynamic Pricing Calculator
Automatically calculates price based on:
- Print volume (L × W × H)
- Material type (PLA vs PLA-CF)
- Infill assumption (20%)
- Material density
- Machine overhead
- Platform fees

### Build Volume Validation
Real-time validation against printer specs:
- Elegoo Centauri Carbon: 260×260×260mm
- Instant feedback on oversized prints

### Status Progression
Automated workflow:
`Pending → In Queue → Printing → Shipped → Delivered`

Creators can only advance to next logical state.

### Rating System
Multi-dimensional ratings:
- Quality (1-5 stars)
- Speed (1-5 stars)
- Pricing (1-5 stars)
- Average displayed on creator profiles

## 🐛 Troubleshooting

### Services not running?
```bash
sudo supervisorctl status
sudo supervisorctl restart all
```

### Database issues?
```bash
# Reset and reseed
/app/scripts/seed_data.sh
```

### Frontend not compiling?
```bash
cd /app/frontend
yarn install
sudo supervisorctl restart frontend
```

### Backend errors?
```bash
tail -f /var/log/supervisor/backend.err.log
```

## 📚 Documentation

- **Detailed Features:** `/app/FEATURES_V2.md`
- **Auth Testing Guide:** `/app/auth_testing.md`
- **Original Features:** `/app/LAYERFORGE_FEATURES.md`

## 🎉 What's Working

✅ Dual authentication (JWT + Google OAuth)  
✅ Stripe payment integration  
✅ Photo upload system  
✅ Advanced filtering & search  
✅ Real-time messaging  
✅ Dynamic pricing  
✅ Job tracking  
✅ Rating system  
✅ Role-based access  
✅ Mobile-responsive UI  

## 🚀 Next Steps

Ready for more features? Consider adding:
- Email notifications
- Real-time notifications (WebSockets)
- 3D file preview
- Print time estimation
- Bulk ordering
- Shipping integration
- Creator portfolios
- Advanced analytics

## 🤝 Support

Need help? Check:
1. This README
2. `/app/FEATURES_V2.md` for detailed docs
3. `/app/auth_testing.md` for auth help
4. API logs: `tail -f /var/log/supervisor/backend.err.log`

---

**Version:** 2.0  
**Status:** ✅ Production Ready  
**Last Updated:** 2025

**Built with ❤️ using LayerForge**
