# LayerForge V2.0 - Complete Feature Documentation

## 🚀 Major Enhancements Implemented

### 1. **Dual Authentication System** 🔐

#### A. JWT-Based Custom Authentication
- **Registration**: Email/password with role selection (Customer/Creator)
- **Login**: Secure authentication with session management
- **Session Management**: 7-day sessions stored in MongoDB
- **Password Security**: SHA-256 hashing

#### B. Emergent Google OAuth
- **One-Click Login**: Google social login via Emergent
- **Automatic Profile**: Auto-creates user profiles from Google data
- **Seamless Integration**: No API keys required
- **Profile Pictures**: Automatically imported from Google

**Testing:**
```bash
# Create test user
curl -X POST http://localhost:8001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "name": "Test User",
    "role": "customer"
  }'

# Login
curl -X POST http://localhost:8001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### 2. **Stripe Payment Integration** 💳

#### Features:
- **Secure Checkout**: Stripe-hosted checkout pages
- **Multiple Payment Methods**: Credit cards + crypto (USDC, stablecoins)
- **Real-time Status**: Payment status polling
- **Webhook Support**: Automatic payment confirmation
- **Transaction History**: All payments stored in database

#### Payment Flow:
1. Customer submits print request
2. Job created with "unpaid" status
3. Customer clicks "Pay Now" button
4. Redirects to Stripe checkout
5. After payment, redirects back to app
6. Status polls and updates automatically
7. Job status changes to "paid"

#### Test Stripe Integration:
```bash
# Create checkout session
curl -X POST http://localhost:8001/api/payments/checkout/session \
  -H "Content-Type: application/json" \
  -H "Cookie: session_token=YOUR_TOKEN" \
  -d '{
    "job_id": "job_123",
    "origin_url": "http://localhost:3000"
  }'
```

**Stripe Test Cards:**
- Success: `4242 4242 4242 4242`
- Declined: `4000 0000 0000 0002`
- 3D Secure: `4000 0027 6000 3184`

### 3. **Photo Upload System** 📸

#### Capabilities:
- **Profile Pictures**: Users can upload custom profile photos
- **Job Photos**: Attach reference images to print requests
- **Completed Prints**: Creators upload photos of finished products
- **Base64 Storage**: Simple storage in MongoDB (production-ready for S3)

#### API Endpoints:
```bash
# Upload profile picture
POST /api/users/profile-picture
{
  "photo_data": "base64_encoded_image",
  "description": "My profile picture"
}

# Add photos to job
POST /api/jobs/{job_id}/photos
{
  "photos": ["base64_image_1", "base64_image_2"]
}
```

### 4. **Advanced Filtering & Search** 🔍

#### Creator Filtering:
- **Material Filter**: PLA, PLA-CF, Other
- **Rating Filter**: Minimum rating threshold
- **Search**: Search creators by name
- **Sort**: By rating, turnaround time

#### Job Filtering:
- **Status Filter**: Pending, In Queue, Printing, Shipped, Delivered
- **Payment Filter**: Paid, Unpaid
- **Search**: Search by description or job ID
- **Multi-filter**: Combine multiple filters

**Frontend Implementation:**
```javascript
// Search creators
<Input 
  placeholder="Search creators..." 
  value={searchQuery}
  onChange={(e) => setSearchQuery(e.target.value)}
/>

// Filter jobs by status
<Select value={statusFilter} onValueChange={setStatusFilter}>
  <SelectItem value="Pending">Pending</SelectItem>
  <SelectItem value="Delivered">Delivered</SelectItem>
</Select>
```

## 🎯 Complete Feature List

### User Management
- ✅ Registration (Email/Password)
- ✅ Login (Email/Password)
- ✅ Google OAuth (Emergent)
- ✅ Profile Management
- ✅ Profile Pictures
- ✅ Role-based Access (Customer/Creator/Admin)
- ✅ Session Management
- ✅ Logout

### Job Management
- ✅ Create Print Requests
- ✅ File Upload (STL, OBJ, 3MF)
- ✅ Dynamic Pricing Calculator
- ✅ Build Volume Validation
- ✅ Status Progression
- ✅ Job Tracking
- ✅ Photo Attachments
- ✅ Search & Filter Jobs

### Creator Features
- ✅ Creator Profiles
- ✅ Rating System (Quality, Speed, Pricing)
- ✅ Turnaround Time Display
- ✅ Job Management Dashboard
- ✅ Status Updates
- ✅ Customer Communication
- ✅ Search & Filter Creators

### Payment System
- ✅ Stripe Integration
- ✅ Secure Checkout
- ✅ Payment Status Tracking
- ✅ Transaction History
- ✅ Payment Webhooks
- ✅ Crypto Support (USDC)

### Communication
- ✅ Real-time Messaging
- ✅ Role-based Chat
- ✅ Message History
- ✅ Unread Message Count

### Search & Filtering
- ✅ Creator Search
- ✅ Job Search
- ✅ Status Filters
- ✅ Payment Filters
- ✅ Multi-criteria Filtering

## 📊 Database Schema

### Collections:

#### users
```javascript
{
  user_id: "user_abc123",
  email: "user@example.com",
  name: "John Doe",
  role: "customer", // customer, creator, admin
  picture: "https://...",
  bio: "...",
  password_hash: "sha256_hash", // JWT only
  created_at: ISODate()
}
```

#### user_sessions
```javascript
{
  user_id: "user_abc123",
  session_token: "jwt_xyz789",
  expires_at: ISODate(),
  created_at: ISODate()
}
```

#### print_jobs
```javascript
{
  job_id: "job_abc123",
  customer_id: "user_abc123",
  creator_id: "user_def456",
  description: "Custom phone holder",
  dimensions: {
    length: 100,
    width: 80,
    height: 50
  },
  material: "PLA",
  file_url: "filename.stl",
  status: "Pending",
  price: 15.0,
  payment_status: "unpaid",
  payment_session_id: "cs_stripe_123",
  photos: ["base64_image_1"],
  messages: [
    {
      sender_id: "user_abc123",
      sender_role: "customer",
      text: "Can you rush this?",
      timestamp: ISODate()
    }
  ],
  rating: {
    quality: 5,
    speed: 4,
    pricing: 4
  },
  created_at: ISODate()
}
```

#### payment_transactions
```javascript
{
  transaction_id: "txn_abc123",
  job_id: "job_abc123",
  customer_id: "user_abc123",
  session_id: "cs_stripe_123",
  amount: 15.0,
  currency: "usd",
  payment_status: "paid",
  created_at: ISODate(),
  updated_at: ISODate()
}
```

## 🔒 Security Features

### Authentication
- ✅ Secure password hashing (SHA-256)
- ✅ HTTP-only cookies
- ✅ Secure cookie flags
- ✅ SameSite protection
- ✅ Token expiration (7 days)
- ✅ Session validation

### Authorization
- ✅ Role-based access control
- ✅ Job ownership verification
- ✅ Protected API endpoints
- ✅ Admin privileges

### Payment Security
- ✅ Server-side price calculation
- ✅ No client-side price manipulation
- ✅ Stripe-hosted checkout
- ✅ Webhook signature verification
- ✅ Idempotent payment processing

## 🎨 UI/UX Enhancements

### Design System
- Modern gradient backgrounds
- Card-based layouts
- Color-coded status badges
- Icon-based navigation
- Responsive design
- Loading states
- Error handling
- Success feedback

### User Experience
- Intuitive navigation
- Real-time updates
- Inline validation
- Clear error messages
- Progress indicators
- Search highlighting
- Filter combinations
- Mobile-friendly

## 📱 Frontend Routes

```
/ - Landing (redirects to auth or dashboard)
/login - Login page (JWT or Google OAuth)
/register - Registration page
/#session_id=... - Auth callback (Emergent OAuth)
/payment-success?session_id=... - Payment success redirect
/payment-cancel - Payment cancellation page
```

## 🔧 Environment Variables

### Backend (.env)
```env
MONGO_URL=mongodb://localhost:27017
DB_NAME=test_database
CORS_ORIGINS=*
STRIPE_API_KEY=sk_test_emergent
JWT_SECRET_KEY=your_secret_key_here
```

### Frontend (.env)
```env
REACT_APP_BACKEND_URL=https://your-app.com
```

## 🧪 Testing

### Test User Creation
```bash
mongosh --eval "
use('test_database');
var userId = 'test-user-' + Date.now();
var sessionToken = 'test_session_' + Date.now();
db.users.insertOne({
  user_id: userId,
  email: 'test@example.com',
  name: 'Test User',
  role: 'customer',
  created_at: new Date()
});
db.user_sessions.insertOne({
  user_id: userId,
  session_token: sessionToken,
  expires_at: new Date(Date.now() + 7*24*60*60*1000),
  created_at: new Date()
});
print('Token: ' + sessionToken);
"
```

### API Testing
```bash
# Get current user
curl http://localhost:8001/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Cookie: session_token=YOUR_TOKEN"

# Get creators
curl http://localhost:8001/api/creators \
  -H "Cookie: session_token=YOUR_TOKEN"

# Create job
curl -X POST http://localhost:8001/api/jobs \
  -H "Content-Type: application/json" \
  -H "Cookie: session_token=YOUR_TOKEN" \
  -d '{
    "creator_id": "creator_123",
    "description": "Test print",
    "dimensions": {"length": 100, "width": 80, "height": 50},
    "material": "PLA"
  }'
```

## 🚀 What's Next?

Potential future enhancements:
- Real-time notifications (WebSockets)
- Email notifications (SendGrid)
- Advanced analytics dashboard
- Creator portfolios with past work
- Bulk order discounts
- Shipping integration (ShipStation)
- Review moderation
- Dispute resolution system
- Material price variations
- 3D file preview
- Print time estimation
- Automatic quotation system

## 📄 API Documentation

Full API documentation available at: `/app/auth_testing.md`

---

**Version:** 2.0  
**Last Updated:** 2025  
**Status:** ✅ Production Ready
