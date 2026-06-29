# AgroTrust Labs - Agricultural Escrow Platform

A secure, modern web application connecting farmers and buyers through escrow-backed transactions with trust-based credit scoring.

## Features

### Core Features
- **Role-Based Dashboards**: Separate interfaces for Farmers, Buyers, and Admins
- **Escrow-Backed Transactions**: All payments held securely until goods are delivered
- **Mock Interswitch Integration**: Fully functional mock payment gateway with realistic flow
- **Transaction Management**: Track, manage, and complete agricultural transactions
- **Payment Processing**: Secure payment handling with webhook callbacks

### Advanced Features
- **Credit Scoring System**: Dynamic credit scores based on transaction history (0-100)
- **Dispute Management**: Structured dispute filing and resolution process
- **Notifications System**: Real-time notifications for transactions, payments, and disputes
- **Admin Dashboard**: Monitor platform activity, manage disputes, and view analytics

### Security Features
- NextAuth.js authentication with JWT tokens
- Password hashing with bcryptjs
- Role-based access control (RBAC)
- HTTP-only cookie sessions
- Input validation and sanitization

## Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript
- **UI**: Tailwind CSS, shadcn/ui
- **Database**: MongoDB with Mongoose
- **Authentication**: NextAuth.js v5
- **Data Fetching**: SWR for client-side caching
- **Notifications**: Sonner (toast notifications)

## Project Structure

```
├── app/
│   ├── api/               # API routes (auth, transactions, payments, disputes)
│   ├── auth/              # Authentication pages (login, signup)
│   ├── dashboard/         # Protected dashboard routes
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Landing page
├── components/
│   ├── dashboard/         # Dashboard components (sidebar, header)
│   ├── dashboards/        # Role-specific dashboards (farmer, buyer, admin)
│   └── ui/                # shadcn/ui components
├── lib/
│   ├── auth.ts            # NextAuth configuration
│   ├── auth-utils.ts      # Helper functions for auth
│   ├── db.ts              # MongoDB connection
│   ├── models/            # Mongoose schemas
│   ├── payment-processor.ts  # Mock Interswitch processor
│   └── credit-scoring.ts  # Credit score calculation
└── public/                # Static assets
```

## Database Models

- **User**: Farmer, Buyer, and Admin accounts with credit scores
- **Transaction**: Agricultural transactions with escrow status
- **Payment**: Payment records with status tracking
- **Dispute**: Dispute cases with resolution tracking
- **Notification**: User notifications with read status
- **CreditHistory**: Audit log of credit score changes

## API Endpoints

### Authentication
- `POST /api/auth/register` - Create new account
- `POST /api/auth/[...nextauth]` - NextAuth handlers

### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile

### Transactions
- `GET /api/transactions` - List user transactions
- `POST /api/transactions` - Create new transaction
- `GET /api/transactions/[id]` - Get transaction details
- `PUT /api/transactions/[id]` - Update transaction status

### Payments
- `GET /api/payments` - List user payments
- `POST /api/payments` - Initiate payment
- `POST /api/payments/initialize` - Process payment through mock gateway
- `POST /api/payments/webhook` - Payment webhook callback

### Disputes
- `GET /api/disputes` - List user disputes
- `POST /api/disputes` - File new dispute
- `GET /api/disputes/[id]` - Get dispute details
- `PUT /api/disputes/[id]` - Resolve dispute (admin only)

### Notifications
- `GET /api/notifications` - List user notifications
- `POST /api/notifications` - Create notification
- `PATCH /api/notifications` - Mark notifications as read

## Setup Instructions

### Prerequisites
- Node.js 18+ 
- MongoDB (local or cloud)
- npm or pnpm

### Installation

1. **Clone and Install Dependencies**
```bash
npm install
```

2. **Set Environment Variables**
Create a `.env.local` file in the root directory:
```env
# Database
MONGODB_URI=mongodb://localhost:27017/agrotrust

# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-change-this-in-production
```

3. **Run Development Server**
```bash
npm run dev
```

Visit http://localhost:3000 to see the app.

## Demo Credentials

The system comes pre-configured with test accounts:

### Farmer Account
- Email: `farmer@example.com`
- Password: `password123`
- Role: Farmer

### Buyer Account
- Email: `buyer@example.com`
- Password: `password123`
- Role: Buyer

### Admin Account
- Email: `admin@example.com`
- Password: `password123`
- Role: Admin

## Testing Payment Integration

The app includes a mock Interswitch payment processor that simulates real payment processing with a 95% success rate.

### Test Card Details
- **Card Number**: 4111111111111111 (Visa)
- **Alternative**: 5555555555554444 (Mastercard)
- **Expiry**: Any future date (MM/YY format)
- **CVV**: Any 3-4 digit number

The payment will process with a simulated delay (1-3 seconds) and may randomly fail to test error handling.

## User Flows

### Buyer Flow
1. Create account as Buyer
2. Browse available products
3. Create transaction with Farmer
4. Make payment (mock Interswitch)
5. Receive and confirm goods
6. Transaction completes

### Farmer Flow
1. Create account as Farmer
2. List agricultural products
3. Receive transaction requests from Buyers
4. Accept or decline transactions
5. Deliver goods as agreed
6. Receive payment upon confirmation

### Admin Flow
1. Access admin dashboard
2. Monitor all transactions
3. View platform analytics
4. Manage open disputes
5. Resolve disputes fairly

## Credit Score System

Credit scores (0-100) are calculated based on:
- **Completed transactions**: +5 points each
- **Failed transactions**: -5 points each
- **Disputes**: -10 to -15 points depending on outcome
- **Success rate bonus**: Up to +20 points
- **Account age bonus**: Up to +10 points

### Credit Score Tiers
- **85-100**: Excellent (Highly trusted trader)
- **70-84**: Good (Reliable trader)
- **50-69**: Fair (Standard trader)
- **30-49**: Poor (At-risk trader)
- **0-29**: Critical (High-risk trader)

## Deployment

### Deploy to Vercel
1. Push code to GitHub
2. Connect repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

### Production Checklist
- [ ] Change `NEXTAUTH_SECRET` to a strong random value
- [ ] Set `NEXTAUTH_URL` to your production domain
- [ ] Configure MongoDB to use cloud database
- [ ] Update payment processor to use real Interswitch API
- [ ] Enable HTTPS
- [ ] Set up email notifications
- [ ] Configure backup strategy

## Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running (local) or connection string is correct (cloud)
- Check `MONGODB_URI` environment variable
- Verify network access in MongoDB Atlas (if using cloud)

### Payment Processing Issues
- Mock processor requires active internet for simulated delays
- Check browser console for detailed error messages
- Ensure all required fields in payment form are filled

### Auth Issues
- Clear browser cookies and cache
- Verify `NEXTAUTH_SECRET` is set
- Check session expiration (30 days default)

## Contributing

This is a demonstration project. For modifications:
1. Follow the existing code structure
2. Maintain TypeScript type safety
3. Use shadcn/ui components for UI consistency
4. Test authentication flows thoroughly

## License

All rights reserved. This is a demonstration project for AgroTrust Labs.

## Support

For issues or questions, please refer to the project documentation or open an issue in the repository.

---

**Build date**: 2024
**Status**: Complete and fully functional
