# LayerForge - 3D Printing Marketplace

## 🎨 Polished Features Overview

### **Core Functionality**

#### 1. **Multi-Role Authentication**
- Switch between Customer, Creator, and Admin roles
- Each role has a customized dashboard and workflow
- Mock authentication for easy testing and demonstration

#### 2. **Customer Features**
- **Browse Creators**: View available 3D printing services with ratings
- **Submit Print Requests**:
  - Detailed description
  - Precise dimensions (mm)
  - Material selection (PLA, PLA-CF, Other)
  - File upload support (STL, OBJ, 3MF)
  - Build volume validation (260×260×260mm)
  - Dynamic pricing calculator
- **Track Jobs**: Monitor status from Pending → Delivered
- **Messaging**: Communicate directly with creators
- **Rate Completed Jobs**: 5-star rating system (Quality, Speed, Pricing)

#### 3. **Creator Features**
- **Dashboard**: View all incoming print requests
- **Job Management**: 
  - Update job status through workflow stages
  - Communicate with customers
  - Track performance metrics
- **Status Progression**: Pending → In Queue → Printing → Shipped → Delivered

#### 4. **Admin Features**
- **Platform Overview**: View all jobs and transactions
- **Moderation**: Access all conversations
- **Analytics**: Track platform activity

### **Technical Features**

#### ✅ **Smart Pricing Calculator**
- Volume-based calculation
- Material-specific multipliers
- Platform fees included
- Minimum price protection

#### ✅ **File Validation**
- Supports industry-standard formats (STL, OBJ, 3MF)
- File size limits (50MB)
- Real-time validation feedback

#### ✅ **Build Volume Validation**
- Checks against Elegoo Centauri Carbon specs
- Real-time dimension validation
- Clear error messaging

#### ✅ **Real-time Messaging**
- Role-based message filtering
- Visual message differentiation
- Message counters

#### ✅ **Rating System**
- Multi-dimensional ratings (Quality, Speed, Pricing)
- Average score calculation
- Historical rating display

### **UI/UX Highlights**

- 🎨 Modern gradient design with orange brand colors
- 📱 Fully responsive layout
- 🎯 Clear visual status indicators
- ⚡ Intuitive navigation
- 🔔 Real-time feedback and validation
- ♿ Accessibility with data-testid attributes

### **Tech Stack**

- **Frontend**: React 19 with Hooks
- **UI Library**: shadcn/ui components (Radix UI)
- **Styling**: Tailwind CSS
- **Icons**: Lucide React

## 🚀 How to Test

### As a Customer:
1. Click "Customer" role button
2. Browse available creators
3. Click "Request Print" on a creator
4. Fill in project details and dimensions
5. Upload a 3D file (you can use any .stl/.obj/.3mf file)
6. Submit request
7. Navigate to "My Jobs" to track
8. Click "Message" to communicate
9. Rate completed jobs

### As a Creator:
1. Click "Creator" role button
2. View incoming print requests
3. Update job status through the workflow
4. Communicate with customers
5. Monitor job progress

### As an Admin:
1. Click "Admin" role button
2. View all platform activity
3. Access all conversations
4. Monitor system health

## 📊 Sample Data

The app comes with pre-configured data:
- **Creator**: LayerForge Official
  - Printer: Elegoo Centauri Carbon
  - Materials: PLA, PLA-CF
  - Rating: ⭐ 4.7 (2 reviews)
  - Turnaround: 3 days

## 🎯 Next Steps

Ready to add more features! Some ideas:
- Payment integration (Stripe)
- User authentication (real accounts)
- Creator profiles with portfolios
- Advanced search and filtering
- Email notifications
- Quote negotiation
- Bulk orders
- Material pricing variations
- Shipping tracking integration
- Photo upload for completed prints

Let me know what you'd like to add next! 🚀
