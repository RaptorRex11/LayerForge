#!/bin/bash

echo "🔐 Setting up Admin Account for LayerForge"
echo ""
echo "This script will help you create or upgrade an account to admin."
echo ""

# Get email from user
read -p "Enter your email address: " EMAIL

if [ -z "$EMAIL" ]; then
    echo "❌ Email is required"
    exit 1
fi

echo ""
echo "Checking if user exists..."

# Check if user exists
USER_EXISTS=$(mongosh --quiet --eval "
use('test_database');
db.users.findOne({email: '$EMAIL'}) ? 'yes' : 'no'
")

if [ "$USER_EXISTS" = "no" ]; then
    echo ""
    echo "📝 User doesn't exist. Let's create a new admin account."
    echo ""
    
    read -p "Enter your full name: " NAME
    read -sp "Enter password: " PASSWORD
    echo ""
    
    if [ -z "$NAME" ] || [ -z "$PASSWORD" ]; then
        echo "❌ Name and password are required"
        exit 1
    fi
    
    # Hash password (simple SHA256 - same as backend)
    HASHED_PASSWORD=$(echo -n "$PASSWORD" | sha256sum | awk '{print $1}')
    
    echo ""
    echo "Creating admin account..."
    
    mongosh --quiet --eval "
    use('test_database');
    var userId = 'admin_' + Date.now();
    db.users.insertOne({
        user_id: userId,
        email: '$EMAIL',
        name: '$NAME',
        picture: null,
        role: 'admin',
        password_hash: '$HASHED_PASSWORD',
        bio: 'Platform Administrator',
        created_at: new Date()
    });
    print('✅ Admin account created!');
    print('Email: $EMAIL');
    print('Password: [hidden]');
    "
else
    echo ""
    echo "✅ User found! Upgrading to admin..."
    echo ""
    
    mongosh --quiet --eval "
    use('test_database');
    db.users.updateOne(
        {email: '$EMAIL'},
        {\$set: {role: 'admin'}}
    );
    print('✅ Account upgraded to admin!');
    "
fi

echo ""
echo "🎉 Done! You can now login with:"
echo "   Email: $EMAIL"
echo "   Password: [your password]"
echo ""
echo "Admin features:"
echo "  • View all jobs and users"
echo "  • Approve/reject creator applications"
echo "  • Access all conversations"
echo "  • Monitor platform activity"
echo ""
