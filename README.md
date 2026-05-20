# PropBazaar — Real Estate Marketplace Platform

A full-stack real estate marketplace similar to MagicBricks/99acres with multiple revenue streams.

## Revenue Model

| Stream | How | Earnings |
|--------|-----|----------|
| Commission (Rental) | 10% of first month rent | ₹2,000 on ₹20K/mo rent |
| Commission (Sale) | 1–2% of sale price | ₹50K–₹1L on ₹50L property |
| Subscriptions | ₹999–₹9,999/month | Recurring monthly income |
| Featured Listings | ₹499–₹2,999/week | Per listing boost |
| Lead Generation | ₹100–₹1,000/lead | Builder/agent leads |
| Home Loan Referral | Bank commission | Per approved loan |
| Legal Services | ₹499–₹4,999/service | Rent agreements, verification |

## Tech Stack

### Frontend
- **Next.js 14** (App Router) + TypeScript
- **Tailwind CSS** — styling
- **TanStack Query** — data fetching & caching
- **Zustand** — state management
- **React Hook Form + Zod** — forms & validation
- **Socket.IO Client** — real-time chat
- **Razorpay** — payments

### Backend
- **Node.js + Express** + TypeScript
- **Prisma ORM** + **PostgreSQL**
- **Socket.IO** — real-time messaging
- **Cloudinary** — image storage
- **Razorpay** — payment gateway
- **JWT** — authentication
- **Twilio** — OTP SMS

## External APIs Required

### 1. Cloudinary (Image Storage) — FREE tier available
- Sign up: https://cloudinary.com
- Get: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- Free: 25GB storage, 25GB bandwidth/month

### 2. Razorpay (Payments) — Required for India
- Sign up: https://razorpay.com
- Get: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`
- Test mode available, 2% transaction fee in production

### 3. Mapbox (Maps) — FREE tier available
- Sign up: https://mapbox.com
- Get: `NEXT_PUBLIC_MAPBOX_TOKEN`
- Free: 50,000 map loads/month

### 4. Twilio (OTP SMS) — Pay per SMS
- Sign up: https://twilio.com
- Get: `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER`
- ~₹0.50 per SMS in India

### 5. PostgreSQL Database
- Local: Install PostgreSQL
- Cloud: Supabase (free), Railway, Render, or AWS RDS

### 6. SMTP Email
- Gmail App Password (free)
- Or: SendGrid, Mailgun, AWS SES

## Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- npm or yarn

### Backend Setup
```bash
cd real-estate-platform/backend
npm install
cp .env.example .env
# Fill in your .env values

npx prisma migrate dev --name init
npx prisma generate
npm run dev
```

### Frontend Setup
```bash
cd real-estate-platform/frontend
npm install
cp .env.example .env.local
# Fill in your .env.local values

npm run dev
```

Open http://localhost:3000

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Get current user |
| POST | /api/auth/send-otp | Send OTP to phone |
| POST | /api/auth/verify-otp | Verify OTP |
| PUT | /api/auth/profile | Update profile |
| PUT | /api/auth/change-password | Change password |

### Properties
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/properties | List with filters |
| GET | /api/properties/featured | Featured listings |
| GET | /api/properties/my | Owner's listings |
| GET | /api/properties/favorites | Saved properties |
| GET | /api/properties/nearby | Nearby properties |
| GET | /api/properties/:id | Property detail |
| POST | /api/properties | Create listing |
| PUT | /api/properties/:id | Update listing |
| DELETE | /api/properties/:id | Delete listing |
| POST | /api/properties/:id/favorite | Save favorite |
| DELETE | /api/properties/:id/favorite | Remove favorite |

### Payments
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/payments/order | Create Razorpay order |
| POST | /api/payments/verify | Verify payment |
| POST | /api/payments/subscribe | Subscribe to plan |
| POST | /api/payments/feature | Feature a listing |
| GET | /api/payments/history | Payment history |

### Leads
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/leads | Create inquiry |
| GET | /api/leads/my | Buyer's inquiries |
| GET | /api/leads/owner | Owner's leads |
| PUT | /api/leads/:id | Update lead status |
| POST | /api/leads/:id/visit | Schedule visit |

### Messages
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/messages | Send message |
| GET | /api/messages/conversations | All conversations |
| GET | /api/messages/thread | Message thread |
| PUT | /api/messages/:id/read | Mark as read |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/admin/analytics | Platform analytics |
| GET | /api/admin/properties | All properties |
| PUT | /api/admin/properties/:id/approve | Approve listing |
| PUT | /api/admin/properties/:id/reject | Reject listing |
| GET | /api/admin/users | All users |
| PUT | /api/admin/users/:id/verify | Verify user |
| GET | /api/admin/transactions | All transactions |

## Deployment

### Backend (Railway/Render)
1. Push to GitHub
2. Connect to Railway or Render
3. Add environment variables
4. Deploy

### Frontend (Vercel)
1. Push to GitHub
2. Import to Vercel
3. Add environment variables
4. Deploy

### Database (Supabase — Free)
1. Create project at supabase.com
2. Get connection string
3. Run `npx prisma migrate deploy`

## Legal Requirements (India)
- Register company (Pvt Ltd recommended)
- RERA compliance for property listings
- GST registration (18% on services)
- Privacy Policy, Terms & Conditions
- Refund Policy
- Data Protection compliance

## Growth Phases
- **Phase 1**: Single city (Pune/Mumbai), local brokers
- **Phase 2**: Mobile app, AI recommendations, WhatsApp integration
- **Phase 3**: Pan-India, builder partnerships, loan marketplace
