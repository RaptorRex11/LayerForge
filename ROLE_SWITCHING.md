# 🔄 Role Switching Feature

## Overview

Users can now easily switch between Customer and Creator roles without creating multiple accounts!

## 🎯 How It Works

### During Registration
When signing up, you choose your initial role with prominent buttons:

**Customer Button:**
- 👤 Icon: User
- Description: "I need prints"
- Use this if you want to order 3D prints

**Creator Button:**
- 📦 Icon: Package  
- Description: "I make prints"
- Use this if you offer 3D printing services

### After Login
Once logged in, you can switch roles anytime using the toggle buttons in the header:

**Location:** Top of the page, in your profile card  
**Buttons:** "Customer" and "Creator"  
**Active Role:** Highlighted button shows current role

## 🔀 Switching Roles

### As Customer → Switch to Creator:
1. Click the "Creator" button in header
2. Role updates instantly
3. Dashboard changes to Creator Dashboard
4. You can now:
   - See incoming print requests
   - Accept/reject jobs
   - Update job status
   - Build your creator profile

### As Creator → Switch to Customer:
1. Click the "Customer" button in header
2. Role updates instantly
3. View changes to Customer view
4. You can now:
   - Browse other creators
   - Submit print requests
   - Make payments
   - Track your orders

## 💡 Use Cases

### Why Switch Roles?

**For Users Who Both Order and Create:**
- You might own a 3D printer AND need prints from specialized creators
- Switch to Customer mode to order complex prints
- Switch to Creator mode to fulfill simple requests

**For Business Owners:**
- Test the platform from both perspectives
- Understand customer experience better
- Manage your own printing business

**For Platform Testing:**
- Test both user journeys
- Verify features work correctly
- Experience the full marketplace

## 🔒 Security & Limitations

### Protected Features:
- ✅ Can switch between Customer and Creator anytime
- ❌ **Cannot** switch to Admin role (admin-only)
- ❌ **Cannot** access admin features as customer/creator
- ✅ All your jobs persist across role switches
- ✅ Profile data maintained across switches

### Admin Role:
- Admin accounts can ONLY be created via database
- No public registration as admin
- No role switching TO admin
- Prevents unauthorized access

**To assign admin:**
```bash
mongosh --eval "
use('test_database');
db.users.updateOne(
  {email: 'your-email@example.com'},
  {\$set: {role: 'admin'}}
);"
```

## 📊 What Happens When You Switch?

### Data Persistence:
- ✅ Your account email and name stay the same
- ✅ All your jobs remain in the database
- ✅ Your ratings and reviews are preserved
- ✅ Profile picture and bio maintained
- ✅ Message history intact

### View Changes:
- **As Customer:** See creators, submit requests, pay, track orders
- **As Creator:** See incoming requests, accept/reject, manage jobs
- **Job List:** Automatically filters to relevant jobs for your role

## 🎨 Visual Indicators

### Current Role Display:
- Small text under your name shows current role
- Active role button is highlighted (solid color)
- Inactive role button is outlined

### Role-Specific Features:
- Customer sees: "Request Print" buttons on creator profiles
- Creator sees: "Accept/Reject" buttons on pending requests
- Dashboard content changes based on role

## 🚀 Best Practices

### For New Users:
1. **Start with one role** during registration
2. **Explore that role** fully first
3. **Switch when needed** to try the other side
4. **Pick your primary role** for regular use

### For Testing:
1. Register as Customer
2. Submit a test request
3. Switch to Creator
4. Review and accept your own request
5. Switch back to Customer
6. Complete payment and track

### For Businesses:
1. Register as Creator (your main role)
2. Set up your creator profile completely
3. Switch to Customer occasionally to:
   - Order specialized prints you can't make
   - Test the customer experience
   - See competitor offerings

## ⚡ Technical Details

### API Endpoint:
```
PUT /api/users/profile
{
  "role": "customer"  // or "creator"
}
```

### Frontend Implementation:
- Role switcher in header
- Instant UI update on switch
- Job list auto-refreshes
- Dashboard content swaps

### Backend Validation:
- Checks role is either "customer" or "creator"
- Blocks "admin" role assignment
- Updates user document in MongoDB
- Returns updated user profile

## ❓ FAQ

**Q: Can I have two separate accounts?**  
A: You can, but it's not necessary! Use role switching instead.

**Q: Will I lose my jobs when switching?**  
A: No! All your data persists. Your jobs are still there.

**Q: Can I switch back and forth multiple times?**  
A: Yes! Switch as often as you need.

**Q: Does my profile reset when switching?**  
A: No. Your name, email, picture, bio all stay the same.

**Q: Will my creator ratings disappear if I switch to customer?**  
A: No. When you switch back to creator, all your ratings are still there.

**Q: Can I be both at the same time?**  
A: Not simultaneously, but you can switch instantly between roles.

**Q: How do I become admin?**  
A: Admin role must be assigned directly in the database. It's not available through the UI.

## 🎯 Summary

**Quick Facts:**
- ✅ Switch between Customer and Creator anytime
- ✅ Toggle buttons in header
- ✅ Instant role change
- ✅ All data preserved
- ✅ Dashboard adapts to role
- ❌ Cannot become admin via UI

**Perfect For:**
- Makers who also order prints
- Testing both experiences
- Business owners
- Platform exploration

---

**Feature Status:** ✅ Live and Working  
**Location:** Profile card in header  
**Access:** All users (except admin role)
