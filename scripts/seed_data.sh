#!/bin/bash

echo "🌱 Seeding LayerForge database with initial data..."

mongosh --quiet --eval "
use('test_database');

// Clear existing data (optional - comment out if you want to keep existing data)
print('Cleaning existing data...');
db.users.deleteMany({});
db.user_sessions.deleteMany({});
db.print_jobs.deleteMany({});
db.payment_transactions.deleteMany({});

// Create Creator User
print('Creating creator user...');
var creatorId = 'creator_layerforge_official';
db.users.insertOne({
  user_id: creatorId,
  email: 'creator@layerforge.com',
  name: 'LayerForge Official',
  role: 'creator',
  picture: null,
  bio: 'Official LayerForge 3D printing service. High quality prints with fast turnaround.',
  printers: ['Elegoo Centauri Carbon'],
  materials: ['PLA', 'PLA-CF'],
  turnaround_days: 3,
  created_at: new Date()
});

// Create Customer User
print('Creating customer user...');
var customerId = 'customer_john_doe';
db.users.insertOne({
  user_id: customerId,
  email: 'john@example.com',
  name: 'John Doe',
  role: 'customer',
  picture: null,
  bio: null,
  created_at: new Date()
});

// Create sessions for both users
print('Creating test sessions...');
var creatorSession = 'session_creator_test_' + Date.now();
var customerSession = 'session_customer_test_' + Date.now();

db.user_sessions.insertOne({
  user_id: creatorId,
  session_token: creatorSession,
  expires_at: new Date(Date.now() + 7*24*60*60*1000),
  created_at: new Date()
});

db.user_sessions.insertOne({
  user_id: customerId,
  session_token: customerSession,
  expires_at: new Date(Date.now() + 7*24*60*60*1000),
  created_at: new Date()
});

// Create sample jobs
print('Creating sample jobs...');

db.print_jobs.insertOne({
  job_id: 'job_sample_001',
  customer_id: customerId,
  creator_id: creatorId,
  description: 'Custom phone stand with cable management',
  dimensions: {
    length: 120,
    width: 80,
    height: 60
  },
  material: 'PLA',
  file_url: 'phone_stand.stl',
  status: 'Printing',
  price: 12.0,
  payment_status: 'paid',
  payment_session_id: null,
  photos: [],
  messages: [
    {
      sender_id: customerId,
      sender_role: 'customer',
      text: 'Can you make this in black PLA?',
      timestamp: new Date(Date.now() - 2*60*60*1000).toISOString()
    },
    {
      sender_id: creatorId,
      sender_role: 'creator',
      text: 'Yes, black PLA is available. Starting print now!',
      timestamp: new Date(Date.now() - 1*60*60*1000).toISOString()
    }
  ],
  rating: null,
  created_at: new Date(Date.now() - 24*60*60*1000)
});

db.print_jobs.insertOne({
  job_id: 'job_sample_002',
  customer_id: customerId,
  creator_id: creatorId,
  description: 'Miniature figurine for tabletop gaming',
  dimensions: {
    length: 30,
    width: 30,
    height: 45
  },
  material: 'PLA',
  file_url: 'figurine.stl',
  status: 'Delivered',
  price: 8.0,
  payment_status: 'paid',
  payment_session_id: null,
  photos: [],
  messages: [],
  rating: {
    quality: 5,
    speed: 4,
    pricing: 5
  },
  created_at: new Date(Date.now() - 7*24*60*60*1000)
});

db.print_jobs.insertOne({
  job_id: 'job_sample_003',
  customer_id: customerId,
  creator_id: creatorId,
  description: 'Replacement part for vintage camera',
  dimensions: {
    length: 45,
    width: 30,
    height: 20
  },
  material: 'PLA-CF',
  file_url: 'camera_part.stl',
  status: 'Pending',
  price: 15.0,
  payment_status: 'unpaid',
  payment_session_id: null,
  photos: [],
  messages: [],
  rating: null,
  created_at: new Date()
});

print('\\n✅ Seeding complete!');
print('\\n📝 Test Accounts:');
print('\\nCreator Account:');
print('  Email: creator@layerforge.com');
print('  Session Token: ' + creatorSession);
print('\\nCustomer Account:');
print('  Email: john@example.com');
print('  Session Token: ' + customerSession);
print('\\n📊 Sample Data:');
print('  - 2 users created');
print('  - 3 sample jobs created');
print('  - 1 job with messages');
print('  - 1 completed job with rating');
print('  - 1 pending unpaid job');
print('\\n🧪 To test with these accounts, use the session tokens above.');
print('\\n💡 Or simply register new accounts through the UI!');
"

echo ""
echo "✨ Done! Your LayerForge marketplace is ready to use."
