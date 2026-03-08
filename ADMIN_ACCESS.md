# 🔐 Admin Access Guide

## How to Become Admin

Admin role is **restricted** and can only be assigned via database for security reasons.

### Option 1: Interactive Script (Easiest)

Run the admin setup script:

```bash
/app/scripts/make_admin.sh
```

**The script will:**
1. Ask for your email address
2. Check if you have an account
3. If yes → Upgrade existing account to admin
4. If no → Create new admin account with password
5. Confirm admin access granted

**Example:**
```bash
$ /app/scripts/make_admin.sh
🔐 Setting up Admin Account for LayerForge

Enter your email address: admin@layerforge.com
Enter your full name: Admin User
Enter password: ********

✅ Admin account created!
Email: admin@layerforge.com
```

### Option 2: Manual Database Command

If you already have an account, upgrade it:

```bash
mongosh --eval "
use('test_database');
db.users.updateOne(
  {email: 'your-email@example.com'},
  {\$set: {role: 'admin'}}
);
print('✅ Admin access granted!');
"
```

### Option 3: Create Fresh Admin Account

Create a completely new admin account:

```bash
mongosh --eval "
use('test_database');

// Hash password (replace with your password)
var password = 'your_secure_password';
var crypto = require('crypto');
var hash = crypto.createHash('sha256').update(password).digest('hex');

db.users.insertOne({
  user_id: 'admin_' + Date.now(),
  email: 'admin@layerforge.com',
  name: 'Admin User',
  picture: null,
  role: 'admin',
  password_hash: hash,
  bio: 'Platform Administrator',
  created_at: new Date()
});
print('✅ Admin created!');
"
```

## How to Login as Admin

Once you have admin access:

1. **Go to login page**
2. **Enter your email and password**
3. **Click "Sign In"**
4. ✅ **You're in as admin!**

**No role selection needed** - the system automatically logs you in with your admin account.

## Admin Features

Once logged in as admin, you'll see:

### 1. **Pending Tab**
- Shows "Pending (X)" in navigation
- View all creator applications
- One-click approve/reject
- See full application details

### 2. **All Jobs Access**
- View every job on the platform
- Monitor customer-creator interactions
- Access all conversations
- Track platform activity

### 3. **Platform Overview**
- See all users
- Monitor transactions
- Check payment status
- System health

### 4. **Creator Management**
- Review applications with full details:
  - Specialty and experience
  - Equipment (printers)
  - Available materials
  - Categories
  - Why they want to be a creator
  - Sample work portfolio
- Approve qualified creators
- Reject unsuitable applications
- Add admin notes

## Testing Admin Access

After setting up admin:

```bash
# 1. Check your role in database
mongosh --eval "
use('test_database');
db.users.findOne({email: 'your-email@example.com'}, {role: 1, email: 1})
"
# Should show: role: 'admin'

# 2. Login to the app
# Use your email and password

# 3. Check for admin features
# You should see:
# - "Pending" tab in navigation
# - Access to all jobs
# - No "Become a Creator" button
```

## Security Notes

### Why Database-Only?

- **Prevents unauthorized admin access**
- **No public admin registration**
- **Only you (database owner) can create admins**
- **No UI for admin creation** = more secure

### Best Practices

1. ✅ Use a **strong password** for admin accounts
2. ✅ Keep admin email **private**
3. ✅ **Don't share** admin credentials
4. ✅ Use a **dedicated email** for admin (not your personal)
5. ✅ **Regularly monitor** admin actions

### Multiple Admins

You can create multiple admin accounts:

```bash
# Run the script multiple times with different emails
/app/scripts/make_admin.sh
# Enter: admin1@layerforge.com

/app/scripts/make_admin.sh
# Enter: admin2@layerforge.com
```

Or upgrade multiple existing accounts:

```bash
mongosh --eval "
use('test_database');
db.users.updateMany(
  {email: {\$in: ['user1@example.com', 'user2@example.com']}},
  {\$set: {role: 'admin'}}
);
"
```

## Removing Admin Access

To demote an admin back to customer:

```bash
mongosh --eval "
use('test_database');
db.users.updateOne(
  {email: 'former-admin@example.com'},
  {\$set: {role: 'customer'}}
);
print('✅ Admin access removed');
"
```

## Troubleshooting

### Can't see admin features?

1. Check your role:
```bash
mongosh --eval "
use('test_database');
db.users.findOne({email: 'YOUR_EMAIL'}, {role: 1})
"
```

2. Should show: `role: 'admin'`

3. If not, run the upgrade command again

### Login not working?

1. Make sure you registered the account first
2. Check email is correct (case-sensitive)
3. Password must match what you set
4. Try resetting password:
```bash
mongosh --eval "
use('test_database');
var newHash = require('crypto').createHash('sha256').update('new_password').digest('hex');
db.users.updateOne(
  {email: 'YOUR_EMAIL'},
  {\$set: {password_hash: newHash}}
);
"
```

## Quick Commands

### Check if admin exists
```bash
mongosh --eval "
use('test_database');
db.users.find({role: 'admin'}, {email: 1, name: 1})
"
```

### List all admins
```bash
mongosh --eval "
use('test_database');
db.users.find({role: 'admin'}).forEach(u => print(u.email + ' - ' + u.name))
"
```

### Remove all admin roles (emergency)
```bash
mongosh --eval "
use('test_database');
db.users.updateMany(
  {role: 'admin'},
  {\$set: {role: 'customer'}}
);
"
```

## Summary

**To become admin:**
1. Run `/app/scripts/make_admin.sh`
2. Enter your email (and create account if needed)
3. Login normally with email/password
4. ✅ You're admin!

**Admin powers:**
- Approve creators
- View all jobs
- Access all messages
- Monitor platform

**Security:**
- Only via database
- No public registration
- You control access
- Strong passwords required

---

**Need Help?**
- Check database: `mongosh --eval "use('test_database'); db.users.find({role: 'admin'})"`
- Run setup script: `/app/scripts/make_admin.sh`
- Manual upgrade: See Option 2 above
