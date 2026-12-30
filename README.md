# Many Cow Farm — Livestock & Dairy Investment Platform

A modern, responsive, full-stack Cow Farm Investment Management Platform built with:

- **Frontend:** React.js + Vite + Tailwind CSS v4 + Recharts + Framer Motion + Lucide Icons
- **Backend:** Node.js + Express + Zod Validation + Helmet + Rate Limiting + Optional Idempotent Cron
- **Database & Auth:** Supabase PostgreSQL + Supabase Auth + Row Level Security (RLS) + Atomic `SECURITY DEFINER` RPCs

---

## Security & Financial Integrity Highlights

- **Zero fake transaction records:** `supabase/seed.sql` seeds *only* the 4 configurable investment packages and initial website settings.
- **No client-side balance manipulation:** Frontend never writes to financial tables (`investments`, `daily_profits`, `withdrawals`, `transactions`, or balance columns on `profiles`). Every financial mutation executes through the Express backend and atomic PostgreSQL RPC functions using `service_role`.
- **No duplicate daily profit credits:** `daily_profits` enforces a strict `UNIQUE (investment_id, profit_date)` constraint paired with `ON CONFLICT DO NOTHING` inside `run_daily_profit_distribution`.
- **Atomic withdrawals with automatic refunds:** Requesting a withdrawal locks the investor's profile row (`FOR UPDATE`), reserves funds from `available_balance` into `pending_withdrawal`, and logs a ledger entry. Rejecting a withdrawal atomically refunds the reserved funds.
- **Separate Admin Console:** Admin routes (`/admin/*`) and `/admin/login` are strictly isolated and require server-verified `profiles.role = 'admin'`.
- **Transparent Risk Disclosure:** Clearly communicates that displayed daily profit rates and total projected returns are planning estimates dependent on actual farm performance, not guaranteed returns.

---

## Project Structure

```text
investment/
├── public/images/            # Generated cow farm & barn photography
├── supabase/
│   ├── schema.sql            # Tables, indexes, RLS policies, atomic RPCs
│   └── seed.sql              # 4 initial packages + settings (no fake transactions)
├── server/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── config/           # Env & Supabase clients
│       ├── lib/finance.js    # Precision rounding & CSV escaping
│       ├── middleware/       # JWT auth, requireAdmin, error handler
│       ├── routes/           # public.js, user.js, admin.js
│       └── index.js          # Express server + optional daily profit cron
├── src/
│   ├── components/           # BrandLogo, PackageCard, StatCard, RiskBanner, etc.
│   ├── context/              # AuthContext, PlatformContext
│   ├── layouts/              # PublicLayout, DashboardLayout, AdminLayout
│   ├── lib/                  # supabase.js, api.js, format.js
│   └── pages/
│       ├── public/           # Home, About, Packages, How It Works, FAQ, Contact, Risk Disclosure
│       ├── auth/             # Login, Register, AdminLogin
│       ├── dashboard/        # Overview, Investments, Daily Profits, Withdrawals, Profile Settings
│       └── admin/            # Overview & Analytics, Investments, Withdrawals, Packages, Users, Transactions, Messages, Settings
├── .env.example
└── vite.config.js
```

---

## Setup Guide

### 1. Create Supabase Project & Run SQL Scripts
1. Create a project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** and run `supabase/schema.sql`.
3. Next, run `supabase/seed.sql` (populates the 4 packages & default settings with zero fake transactions).

### 2. Configure Environment Variables
Copy the example env files and fill in your Supabase project keys:

```powershell
Copy-Item .env.example .env
Copy-Item server\.env.example server\.env
```

- **`.env` (Frontend):**
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_ANON_KEY`
  - `VITE_API_URL=http://localhost:5000/api`
- **`server/.env` (Backend — keep secret!):**
  - `PORT=5000`
  - `CLIENT_ORIGIN=http://localhost:5173`
  - `SUPABASE_URL`
  - `SUPABASE_ANON_KEY`
  - `SUPABASE_SERVICE_ROLE_KEY`

### 3. Install Dependencies
```powershell
npm install
Set-Location server; npm install; Set-Location ..
```

### 4. Promote Your First Admin User
1. Register your account normally on `/register`.
2. In Supabase **SQL Editor**, promote that email to admin:
   ```sql
   UPDATE public.profiles SET role = 'admin' WHERE email = 'your-admin@example.com';
   ```
3. Sign in at **`/admin/login`** to access the Admin Control Center.

### 5. Run Development Servers
In two terminals:
```powershell
# Terminal 1 — Backend Express API (port 5000)
Set-Location server; npm run dev

# Terminal 2 — Frontend Vite App (port 5173)
npm run dev
```

### 6. Build for Production
```powershell
npm run build
```

---

## Key API Endpoints

- **Public:** `GET /api/public/health`, `GET /api/public/packages`, `GET /api/public/settings`, `POST /api/public/contact`
- **User (JWT):** `GET /api/user/dashboard`, `GET|POST /api/user/investments`, `GET /api/user/profits`, `GET|POST /api/user/withdrawals`, `GET /api/user/transactions`, `GET|PUT /api/user/profile`
- **Admin (JWT + `role=admin`):** `GET /api/admin/overview`, `GET /api/admin/analytics`, `GET /api/admin/investments`, `POST /api/admin/investments/:id/process`, `POST /api/admin/profits/run`, `GET /api/admin/withdrawals`, `POST /api/admin/withdrawals/:id/process`, `GET|POST|PUT /api/admin/packages`, `GET /api/admin/users`, `POST /api/admin/users/:id/balance`, `PATCH /api/admin/users/:id/status`, `GET /api/admin/transactions`, `GET /api/admin/transactions/export`, `GET|PATCH /api/admin/messages`, `GET|PUT /api/admin/settings`
