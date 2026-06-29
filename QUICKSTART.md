# AgroTrust Labs - Quick Start Guide

Get up and running with AgroTrust Labs in 5 minutes!

## Prerequisites

- Node.js 18+ installed
- MongoDB running locally (or use MongoDB Atlas)
- npm or pnpm package manager

## Quick Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
Create `.env.local` file (copy from `.env.example`):
```bash
cp .env.example .env.local
```

Update if needed:
```env
MONGODB_URI=mongodb://localhost:27017/agrotrust
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-super-secret-key-change-in-production
```

### 3. Start MongoDB
If using local MongoDB:
```bash
mongod
```

If using MongoDB Atlas, just ensure your connection string in `.env.local` is correct.

### 4. Run Development Server
```bash
npm run dev
```

Visit: **http://localhost:3000**

## First Steps

### 1. Visit Landing Page
You'll see a beautiful landing page explaining the platform.

### 2. Sign Up or Login
**Option A - Create New Account**:
- Click "Get Started" on landing page
- Choose role: Farmer or Buyer
- Fill in details
- Create account

**Option B - Use Demo Accounts**:
Login with one of these accounts:

**Farmer Account**:
```
Email: farmer@example.com
Password: password123
```

**Buyer Account**:
```
Email: buyer@example.com
Password: password123
```

**Admin Account**:
```
Email: admin@example.com
Password: password123
```

### 3. Explore Your Dashboard
- See role-specific dashboard
- View transactions and payments
- Check your credit score
- Read notifications

## Testing a Full Transaction

### Flow: Farmer → Buyer → Payment → Completion

**Step 1: Login as Buyer**
```
Email: buyer@example.com
Password: password123
```

**Step 2: Browse Products**
- Go to "Browse Products" (or create a transaction directly)
- Create a new transaction

**Step 3: Initiate Payment**
- Go to Transactions
- Click on pending transaction
- Click "Initiate Payment"

**Step 4: Process Payment**
- You'll be redirected to checkout
- Use test card: `4111111111111111`
- Expiry: Any future date (e.g., 12/25)
- CVV: Any 3 digits (e.g., 123)
- Enter cardholder name
- Click "Pay"

**Step 5: Complete Delivery**
- Payment will process (95% success rate)
- Click "Mark as Delivered"
- Transaction status becomes "Completed"

**Step 6: Check Farmer Account**
- Login as farmer
- See completed transaction
- See payment received notification
- Check updated credit score

## Key Flows to Try

### 1. File a Dispute
- Go to any transaction
- Click "File Dispute"
- Fill in dispute details
- Admin can resolve in Admin Dashboard

### 2. Check Notifications
- Click bell icon in header
- See all notifications
- Mark as read

### 3. View Credit Score
- Go to Profile
- See your credit score and rating
- See transaction statistics

### 4. Admin Functions
- Login as admin
- See all transactions
- View pending disputes
- Resolve disputes with custom amounts

## Test Card Numbers

Use any of these for testing:

| Card | Number | Status |
|------|--------|--------|
| Visa | 4111111111111111 | Always works |
| Mastercard | 5555555555554444 | Always works |
| Amex | 378282246310005 | Always works |
| Generic | Any 16 digits | 95% success rate |

**Expiry**: Any future date (MM/YY format)
**CVV**: Any 3-4 digits

## Useful Commands

### Run Tests
```bash
# (Tests not included in this demo, but can be added)
```

### Build for Production
```bash
npm run build
npm run start
```

### Check Database
MongoDB Atlas or use MongoDB Compass:
```
Connection: mongodb://localhost:27017/agrotrust
```

## Troubleshooting

### MongoDB Connection Error
```
Error: connect ECONNREFUSED
```
**Solution**: Start MongoDB first or check connection string

### Port Already in Use
```
Error: EADDRINUSE: address already in use :::3000
```
**Solution**: 
```bash
# Kill process on port 3000
npx kill-port 3000
```

### Session/Auth Issues
```
Solution: Clear browser cookies and login again
```

### Payment Not Processing
```
Solution: 
- Check browser console for errors
- Ensure all payment form fields filled
- Try different test card
```

## Explore the Code

### Key Files to Review

**Authentication**:
- `/lib/auth.ts` - NextAuth setup
- `/app/auth/login/page.tsx` - Login UI

**Transactions**:
- `/lib/models/Transaction.ts` - Transaction schema
- `/app/api/transactions/route.ts` - Transaction API

**Payments**:
- `/lib/payment-processor.ts` - Mock payment gateway
- `/app/api/payments/initialize/route.ts` - Payment processing

**Dashboard**:
- `/app/dashboard/page.tsx` - Role-based routing
- `/components/dashboards/farmer-dashboard.tsx` - Farmer view
- `/components/dashboards/buyer-dashboard.tsx` - Buyer view
- `/components/dashboards/admin-dashboard.tsx` - Admin view

## Next Steps

### To Deploy to Production

1. **Update Environment**:
   - Change `NEXTAUTH_SECRET` to strong random string
   - Set `NEXTAUTH_URL` to your domain
   - Use MongoDB Atlas cloud database

2. **Configure Real Payment Gateway**:
   - Get Interswitch API credentials
   - Update `/lib/payment-processor.ts` with real API calls

3. **Add Email Notifications**:
   - Integrate email service (SendGrid, Resend, etc.)
   - Update notification creation

4. **Deploy to Vercel**:
   ```bash
   npm i -g vercel
   vercel
   ```

### Advanced Features to Add

- Document uploads for disputes
- SMS notifications
- Advanced credit score rules
- Transaction search and filtering
- Batch payment processing
- Commission/fees system
- Marketplace recommendations

## Resources

- **Documentation**: See `README.md`
- **Implementation Details**: See `IMPLEMENTATION_SUMMARY.md`
- **Environment Template**: See `.env.example`

## Getting Help

Review the code in these locations:
- `/lib/` - All business logic
- `/app/api/` - API endpoints
- `/components/` - UI components
- `/app/dashboard/` - Dashboard pages

Each file has TypeScript types and comments explaining the logic.

## Success Checklist

- [ ] Dependencies installed
- [ ] MongoDB running
- [ ] `.env.local` configured
- [ ] Development server running
- [ ] Landed on homepage
- [ ] Created test account or logged in
- [ ] Viewed dashboard
- [ ] Created a transaction
- [ ] Processed a payment
- [ ] Checked notifications
- [ ] Viewed credit score

## You're Ready!

Congratulations! You now have a fully functional agricultural escrow platform. 

**Key features working**:
- ✓ User authentication and roles
- ✓ Transaction management
- ✓ Payment processing
- ✓ Dispute system
- ✓ Credit scoring
- ✓ Notifications
- ✓ Admin dashboard

Start exploring and building! 🚀

---

**Need more?** Check out the full documentation in `README.md` and `IMPLEMENTATION_SUMMARY.md`.


