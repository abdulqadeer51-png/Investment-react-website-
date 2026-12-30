export function formatPKR(value, { decimals = 0 } = {}) {
  const num = Number(value)
  if (!Number.isFinite(num)) return 'Rs. 0'
  return `Rs. ${num.toLocaleString('en-PK', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`
}

export function formatPKRCompact(value) {
  const num = Number(value)
  if (!Number.isFinite(num)) return 'Rs. 0'
  if (Math.abs(num) >= 1_000_000) return `Rs. ${(num / 1_000_000).toFixed(2)}M`
  if (Math.abs(num) >= 1_000) return `Rs. ${(num / 1_000).toFixed(1)}K`
  return formatPKR(num)
}

export function formatPercent(value) {
  const num = Number(value)
  if (!Number.isFinite(num)) return '0%'
  return `${num.toFixed(2).replace(/\.00$/, '')}%`
}

export function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)
  return date.toLocaleDateString('en-PK', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function formatDateTime(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)
  return date.toLocaleString('en-PK', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function roundMoney(value) {
  const num = Number(value)
  if (!Number.isFinite(num)) return 0
  return Math.round((num + Number.EPSILON) * 100) / 100
}

export const STATUS_STYLES = {
  pending: 'bg-amber-50 text-amber-800 border-amber-200',
  approved: 'bg-sky-50 text-sky-800 border-sky-200',
  processing: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  active: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  completed: 'bg-forest-100 text-forest-900 border-forest-200',
  rejected: 'bg-rose-50 text-rose-800 border-rose-200',
  inactive: 'bg-slate-100 text-slate-600 border-slate-200',
  new: 'bg-amber-50 text-amber-800 border-amber-200',
  read: 'bg-sky-50 text-sky-800 border-sky-200',
  resolved: 'bg-emerald-50 text-emerald-800 border-emerald-200',
}

export const METHOD_LABELS = {
  easypaisa: 'Easypaisa',
  jazzcash: 'JazzCash',
  bank: 'Bank Transfer',
}

export const TX_TYPE_LABELS = {
  investment_approved: 'Investment Approved',
  daily_profit: 'Daily Profit Credit',
  withdrawal_request: 'Withdrawal Request',
  withdrawal_completed: 'Withdrawal Completed',
  withdrawal_refund: 'Withdrawal Refund',
  admin_credit: 'Admin Credit',
  admin_debit: 'Admin Debit',
}

/**
 * Default package catalog mirrors supabase/seed.sql strictly for public preview
 * when the backend/database has not yet been connected. Contains ZERO fake transactions.
 */
export const DEFAULT_PUBLIC_PACKAGES = [
  {
    id: 'preview-starter',
    slug: 'starter',
    name: 'Starter Package',
    description:
      'Designed for first-time livestock investors seeking transparent exposure to dairy herd operations with a modest entry capital.',
    amount: 10000,
    daily_profit_rate: 0.4,
    duration_days: 90,
    estimated_daily_profit: 40,
    total_projected_profit: 3600,
    total_projected_return: 13600,
    status: 'active',
    is_featured: false,
    highlights: [
      'Co-funded dairy cattle allocation',
      'Daily projected profit tracking',
      'Online farm status reporting',
      'Easypaisa, JazzCash & Bank payouts',
    ],
  },
  {
    id: 'preview-silver',
    slug: 'silver',
    name: 'Silver Package',
    description:
      'Balanced agricultural participation backing milk production and rotational fodder management across expanding herd units.',
    amount: 25000,
    daily_profit_rate: 0.5,
    duration_days: 120,
    estimated_daily_profit: 125,
    total_projected_profit: 15000,
    total_projected_return: 40000,
    status: 'active',
    is_featured: false,
    highlights: [
      'Dedicated herd unit share',
      'Priority daily ledger reporting',
      'Quarterly veterinary health summaries',
      'Easypaisa, JazzCash & Bank payouts',
    ],
  },
  {
    id: 'preview-gold',
    slug: 'gold',
    name: 'Gold Package',
    description:
      'Our most popular tier supporting high-yield dairy cattle, cold-chain milk logistics, and structured farm expansion.',
    amount: 50000,
    daily_profit_rate: 0.6,
    duration_days: 150,
    estimated_daily_profit: 300,
    total_projected_profit: 45000,
    total_projected_return: 95000,
    status: 'active',
    is_featured: true,
    highlights: [
      'Expanded dairy cattle unit allocation',
      'Cold-chain & milk yield participation',
      'Priority withdrawal review queue',
      'Dedicated investor support desk',
    ],
  },
  {
    id: 'preview-premium',
    slug: 'premium',
    name: 'Premium Package',
    description:
      'Institutional-grade farm participation designed for long-horizon investors supporting full-cycle herd breeding and commercial dairy supply.',
    amount: 100000,
    daily_profit_rate: 0.75,
    duration_days: 180,
    estimated_daily_profit: 750,
    total_projected_profit: 135000,
    total_projected_return: 235000,
    status: 'active',
    is_featured: false,
    highlights: [
      'Full-cycle herd & breeding allocation',
      'Scheduled on-site farm visit access',
      'Detailed monthly farm performance briefs',
      'Priority payout processing',
    ],
  },
]

export const DEFAULT_PLATFORM_SETTINGS = {
  platform_info: {
    name: 'Many Cow Farm',
    tagline: 'Modern Livestock & Dairy Investment Platform',
    support_email: 'support@manycowfarm.com',
    support_phone: '+92 300 0000000',
    whatsapp: '+92 300 0000000',
    address: 'Agricultural Estate Road, District Sahiwal, Punjab, Pakistan',
    office_hours: 'Mon – Sat, 9:00 AM – 6:00 PM PKT',
    currency: 'PKR',
    currency_symbol: 'Rs.',
  },
  financial_rules: {
    min_withdrawal: 1000,
    withdrawal_fee_percent: 0,
    profit_payout_schedule: 'Daily after farm ledger verification (once per calendar day per active investment)',
    maintenance_mode: false,
  },
  payment_instructions: {
    bank_name: 'Configure Bank Name in Admin Settings',
    bank_account_title: 'Many Cow Farm Pvt. Ltd.',
    bank_account_number: 'Configure IBAN / Account Number in Admin Settings',
    easypaisa_title: 'Configure Easypaisa Title',
    easypaisa_number: 'Configure Easypaisa Number',
    jazzcash_title: 'Configure JazzCash Title',
    jazzcash_number: 'Configure JazzCash Number',
    note: 'Transfer your exact package amount using one of the verified farm accounts above, then submit the transaction reference ID in your investment request for admin verification.',
  },
  risk_disclosure: {
    banner:
      'Projected returns are illustrative estimates based on historical livestock and dairy operations and are not guaranteed. Actual returns depend on farm performance, milk yield, feed costs, livestock health, and market conditions.',
    full_notice:
      'Investing in agricultural and livestock operations carries inherent risks, including cattle health events, fluctuations in feed and veterinary expenses, seasonal dairy yield variance, regulatory changes, and liquidity constraints during active farm cycles. Projected daily profit rates and total projected returns displayed on this platform represent planning estimates configured by farm management and do not constitute guaranteed, fixed, or risk-free income. Investors should evaluate their personal financial situation and risk tolerance before participating.',
  },
}
