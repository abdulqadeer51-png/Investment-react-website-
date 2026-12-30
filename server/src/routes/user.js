import { Router } from 'express'
import { z } from 'zod'
import { supabaseAdmin } from '../config/supabase.js'
import { computePackageProjection, roundMoney, todayUtcIso } from '../lib/finance.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()
router.use(requireAuth)

/**
 * GET /api/user/dashboard
 * Returns real DB-backed KPI metrics, active investments, profit series, and recent ledger entries.
 */
router.get('/dashboard', async (req, res, next) => {
  try {
    const userId = req.profile.id
    const today = todayUtcIso()
    const thirtyDaysAgo = new Date(Date.now() - 29 * 86400000).toISOString().slice(0, 10)

    const [
      { data: investments, error: invErr },
      { data: recentTransactions, error: txErr },
      { data: profitRows, error: pfErr },
      { data: todayProfitRows, error: todayErr },
      { data: settingsRows, error: setErr },
    ] = await Promise.all([
      supabaseAdmin
        .from('investments')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false }),
      supabaseAdmin
        .from('transactions')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(10),
      supabaseAdmin
        .from('daily_profits')
        .select('profit_date, amount')
        .eq('user_id', userId)
        .gte('profit_date', thirtyDaysAgo)
        .order('profit_date', { ascending: true }),
      supabaseAdmin
        .from('daily_profits')
        .select('amount')
        .eq('user_id', userId)
        .eq('profit_date', today),
      supabaseAdmin
        .from('website_settings')
        .select('key, value')
        .in('key', ['financial_rules', 'payment_instructions', 'risk_disclosure']),
    ])

    if (invErr) throw invErr
    if (txErr) throw txErr
    if (pfErr) throw pfErr
    if (todayErr) throw todayErr
    if (setErr) throw setErr

    const todaysProfit = roundMoney(
      (todayProfitRows || []).reduce((sum, r) => sum + Number(r.amount), 0),
    )

    // Aggregate real daily profits by date (no fake points!)
    const chartMap = new Map()
    for (const row of profitRows || []) {
      const prev = chartMap.get(row.profit_date) || 0
      chartMap.set(row.profit_date, roundMoney(prev + Number(row.amount)))
    }
    const profitChart = Array.from(chartMap.entries()).map(([date, amount]) => ({
      date,
      amount,
    }))

    const settings = {}
    for (const s of settingsRows || []) {
      settings[s.key] = s.value
    }

    const activeInvestments = (investments || []).filter((i) => i.status === 'active')
    const pendingInvestments = (investments || []).filter((i) => i.status === 'pending')

    res.json({
      profile: {
        id: req.profile.id,
        email: req.profile.email,
        full_name: req.profile.full_name,
        phone: req.profile.phone,
        city: req.profile.city,
        role: req.profile.role,
        default_payout_method: req.profile.default_payout_method,
        default_account_title: req.profile.default_account_title,
        default_account_number: req.profile.default_account_number,
        default_bank_name: req.profile.default_bank_name,
      },
      summary: {
        total_invested: roundMoney(req.profile.total_invested),
        available_balance: roundMoney(req.profile.available_balance),
        todays_profit: todaysProfit,
        total_earned: roundMoney(req.profile.total_earned),
        pending_withdrawal: roundMoney(req.profile.pending_withdrawal),
        total_withdrawn: roundMoney(req.profile.total_withdrawn),
        active_count: activeInvestments.length,
        pending_count: pendingInvestments.length,
      },
      active_investments: activeInvestments,
      profit_chart: profitChart,
      recent_transactions: recentTransactions || [],
      settings,
    })
  } catch (err) {
    next(err)
  }
})

/**
 * GET /api/user/investments
 */
router.get('/investments', async (req, res, next) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('investments')
      .select('*')
      .eq('user_id', req.profile.id)
      .order('created_at', { ascending: false })

    if (error) throw error
    res.json({ investments: data || [] })
  } catch (err) {
    next(err)
  }
})

const createInvestmentSchema = z.object({
  package_id: z.string().uuid(),
  payment_method: z.enum(['easypaisa', 'jazzcash', 'bank']),
  payment_reference: z.string().trim().min(4, 'Enter your payment transaction reference ID').max(120),
  investor_notes: z.string().trim().max(500).optional().default(''),
  risk_acknowledged: z.literal(true, {
    errorMap: () => ({ message: 'You must acknowledge the investment risk disclosure before submitting.' }),
  }),
})

/**
 * POST /api/user/investments
 * All amounts, rates, durations, and projections are strictly read from DB package config.
 */
router.post('/investments', async (req, res, next) => {
  try {
    const parsed = createInvestmentSchema.safeParse(req.body)
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid investment request.',
        details: parsed.error.flatten().fieldErrors,
      })
    }

    const { package_id, payment_method, payment_reference, investor_notes, risk_acknowledged } = parsed.data

    const { data: pkg, error: pkgErr } = await supabaseAdmin
      .from('investment_packages')
      .select('*')
      .eq('id', package_id)
      .eq('status', 'active')
      .single()

    if (pkgErr || !pkg) {
      return res.status(404).json({ error: 'Selected investment package is not available.' })
    }

    const projected = computePackageProjection(pkg)

    const { data: created, error: insertErr } = await supabaseAdmin
      .from('investments')
      .insert({
        user_id: req.profile.id,
        package_id: pkg.id,
        package_name: pkg.name,
        amount: projected.amount,
        daily_profit_rate: projected.daily_profit_rate,
        daily_profit_amount: projected.estimated_daily_profit,
        duration_days: projected.duration_days,
        total_projected_return: projected.total_projected_return,
        payment_method,
        payment_reference,
        investor_notes,
        risk_acknowledged,
        status: 'pending',
      })
      .select('*')
      .single()

    if (insertErr) throw insertErr

    res.status(201).json({
      message: 'Investment request submitted successfully and is awaiting admin verification.',
      investment: created,
    })
  } catch (err) {
    next(err)
  }
})

/**
 * GET /api/user/profits
 */
router.get('/profits', async (req, res, next) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('daily_profits')
      .select('*, investments(reference_code, package_name)')
      .eq('user_id', req.profile.id)
      .order('profit_date', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(200)

    if (error) throw error
    res.json({ profits: data || [] })
  } catch (err) {
    next(err)
  }
})

/**
 * GET /api/user/withdrawals
 */
router.get('/withdrawals', async (req, res, next) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('withdrawals')
      .select('*')
      .eq('user_id', req.profile.id)
      .order('created_at', { ascending: false })

    if (error) throw error
    res.json({
      withdrawals: data || [],
      available_balance: roundMoney(req.profile.available_balance),
      pending_withdrawal: roundMoney(req.profile.pending_withdrawal),
      total_withdrawn: roundMoney(req.profile.total_withdrawn),
    })
  } catch (err) {
    next(err)
  }
})

const createWithdrawalSchema = z.object({
  amount: z.coerce.number().positive().max(100000000),
  method: z.enum(['easypaisa', 'jazzcash', 'bank']),
  account_title: z.string().trim().min(2).max(120),
  account_number: z.string().trim().min(6).max(60),
  bank_name: z.string().trim().max(120).optional().default(''),
  user_notes: z.string().trim().max(400).optional().default(''),
})

/**
 * POST /api/user/withdrawals
 * Atomically checks balance, locks funds into pending_withdrawal, and logs ledger entry in DB RPC.
 */
router.post('/withdrawals', async (req, res, next) => {
  try {
    const parsed = createWithdrawalSchema.safeParse(req.body)
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid withdrawal request.',
        details: parsed.error.flatten().fieldErrors,
      })
    }

    const { amount, method, account_title, account_number, bank_name, user_notes } = parsed.data
    if (method === 'bank' && bank_name.length < 2) {
      return res.status(400).json({ error: 'Please specify your bank name for bank transfers.' })
    }

    const { data: ruleRow } = await supabaseAdmin
      .from('website_settings')
      .select('value')
      .eq('key', 'financial_rules')
      .single()

    const minWithdrawal = Number(ruleRow?.value?.min_withdrawal ?? 1000)
    const feePercent = Number(ruleRow?.value?.withdrawal_fee_percent ?? 0)

    const { data, error } = await supabaseAdmin.rpc('create_withdrawal_request', {
      p_user_id: req.profile.id,
      p_amount: roundMoney(amount),
      p_fee_percent: feePercent,
      p_min_amount: minWithdrawal,
      p_method: method,
      p_account_title: account_title,
      p_account_number: account_number,
      p_bank_name: method === 'bank' ? bank_name : '',
      p_user_notes: user_notes,
    })

    if (error) {
      return res.status(400).json({ error: error.message || 'Unable to process withdrawal request.' })
    }

    res.status(201).json({
      message: 'Withdrawal request submitted. Funds have been reserved pending admin review.',
      withdrawal: data,
    })
  } catch (err) {
    next(err)
  }
})

/**
 * GET /api/user/transactions
 */
router.get('/transactions', async (req, res, next) => {
  try {
    const type = typeof req.query.type === 'string' ? req.query.type : ''
    let query = supabaseAdmin
      .from('transactions')
      .select('*')
      .eq('user_id', req.profile.id)
      .order('created_at', { ascending: false })
      .limit(250)

    if (type) query = query.eq('type', type)

    const { data, error } = await query
    if (error) throw error

    res.json({ transactions: data || [] })
  } catch (err) {
    next(err)
  }
})

/**
 * GET /api/user/profile & PUT /api/user/profile
 * Strictly whitelists non-financial profile fields ONLY.
 */
router.get('/profile', (req, res) => {
  const { id, email, full_name, phone, city, role, is_active, default_payout_method, default_account_title, default_account_number, default_bank_name, created_at } = req.profile
  res.json({
    profile: { id, email, full_name, phone, city, role, is_active, default_payout_method, default_account_title, default_account_number, default_bank_name, created_at },
  })
})

const profileSchema = z.object({
  full_name: z.string().trim().min(2).max(120),
  phone: z.string().trim().max(40).optional().default(''),
  city: z.string().trim().max(80).optional().default(''),
  default_payout_method: z.enum(['easypaisa', 'jazzcash', 'bank']).nullable().optional(),
  default_account_title: z.string().trim().max(120).optional().default(''),
  default_account_number: z.string().trim().max(60).optional().default(''),
  default_bank_name: z.string().trim().max(120).optional().default(''),
})

router.put('/profile', async (req, res, next) => {
  try {
    const parsed = profileSchema.safeParse(req.body)
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid profile fields.',
      })
    }

    const { data, error } = await supabaseAdmin
      .from('profiles')
      .update({
        full_name: parsed.data.full_name,
        phone: parsed.data.phone,
        city: parsed.data.city,
        default_payout_method: parsed.data.default_payout_method ?? null,
        default_account_title: parsed.data.default_account_title,
        default_account_number: parsed.data.default_account_number,
        default_bank_name: parsed.data.default_bank_name,
      })
      .eq('id', req.profile.id)
      .select('id, email, full_name, phone, city, role, default_payout_method, default_account_title, default_account_number, default_bank_name')
      .single()

    if (error) throw error

    res.json({ message: 'Profile updated successfully.', profile: data })
  } catch (err) {
    next(err)
  }
})

export default router
