import { Router } from 'express'
import { z } from 'zod'
import { supabaseAdmin } from '../config/supabase.js'
import { computePackageProjection, csvEscape, isIsoDate, roundMoney, todayUtcIso } from '../lib/finance.js'
import { requireAdmin, requireAuth } from '../middleware/auth.js'

const router = Router()
router.use(requireAuth, requireAdmin)

/**
 * GET /api/admin/overview
 * Real aggregated platform KPIs from PostgreSQL.
 */
router.get('/overview', async (_req, res, next) => {
  try {
    const [
      { count: totalUsers, error: uErr },
      { data: investments, error: iErr },
      { data: withdrawals, error: wErr },
      { data: profits, error: pErr },
      { count: unreadMessages, error: mErr },
    ] = await Promise.all([
      supabaseAdmin.from('profiles').select('id', { count: 'exact', head: true }),
      supabaseAdmin.from('investments').select('amount, status, created_at'),
      supabaseAdmin.from('withdrawals').select('amount, status, created_at'),
      supabaseAdmin.from('daily_profits').select('amount, profit_date'),
      supabaseAdmin.from('contact_messages').select('id', { count: 'exact', head: true }).eq('status', 'new'),
    ])

    if (uErr) throw uErr
    if (iErr) throw iErr
    if (wErr) throw wErr
    if (pErr) throw pErr
    if (mErr) throw mErr

    const activeOrCompletedInv = (investments || []).filter((i) => i.status === 'active' || i.status === 'completed')
    const pendingInvestments = (investments || []).filter((i) => i.status === 'pending')
    const pendingWithdrawals = (withdrawals || []).filter((w) => ['pending', 'approved', 'processing'].includes(w.status))
    const completedWithdrawals = (withdrawals || []).filter((w) => w.status === 'completed')

    const totalFarmCapital = roundMoney(activeOrCompletedInv.reduce((s, i) => s + Number(i.amount), 0))
    const totalProfitDistributed = roundMoney((profits || []).reduce((s, p) => s + Number(p.amount), 0))
    const totalWithdrawn = roundMoney(completedWithdrawals.reduce((s, w) => s + Number(w.amount), 0))

    res.json({
      stats: {
        total_users: totalUsers || 0,
        total_investments: (investments || []).length,
        active_investments: activeOrCompletedInv.filter((i) => i.status === 'active').length,
        total_farm_capital: totalFarmCapital,
        total_profit_distributed: totalProfitDistributed,
        total_withdrawn: totalWithdrawn,
        pending_investments_count: pendingInvestments.length,
        pending_investments_amount: roundMoney(pendingInvestments.reduce((s, i) => s + Number(i.amount), 0)),
        pending_withdrawals_count: pendingWithdrawals.length,
        pending_withdrawals_amount: roundMoney(pendingWithdrawals.reduce((s, w) => s + Number(w.amount), 0)),
        unread_messages: unreadMessages || 0,
      },
    })
  } catch (err) {
    next(err)
  }
})

/**
 * GET /api/admin/analytics
 * Real Daily and Monthly time-series aggregations.
 */
router.get('/analytics', async (_req, res, next) => {
  try {
    const [{ data: investments, error: iErr }, { data: profits, error: pErr }, { data: withdrawals, error: wErr }] =
      await Promise.all([
        supabaseAdmin.from('investments').select('amount, status, approved_at, created_at, package_name'),
        supabaseAdmin.from('daily_profits').select('amount, profit_date'),
        supabaseAdmin.from('withdrawals').select('amount, status, created_at'),
      ])

    if (iErr) throw iErr
    if (pErr) throw pErr
    if (wErr) throw wErr

    const dailyMap = new Map()
    const monthlyMap = new Map()
    const pkgMap = new Map()

    const ensureBucket = (map, key) => {
      if (!map.has(key)) map.set(key, { period: key, investments: 0, profits: 0, withdrawals: 0 })
      return map.get(key)
    }

    for (const inv of investments || []) {
      if (inv.status === 'active' || inv.status === 'completed') {
        const day = (inv.approved_at || inv.created_at).slice(0, 10)
        const month = day.slice(0, 7)
        ensureBucket(dailyMap, day).investments = roundMoney(ensureBucket(dailyMap, day).investments + Number(inv.amount))
        ensureBucket(monthlyMap, month).investments = roundMoney(ensureBucket(monthlyMap, month).investments + Number(inv.amount))
        pkgMap.set(inv.package_name, roundMoney((pkgMap.get(inv.package_name) || 0) + Number(inv.amount)))
      }
    }

    for (const pf of profits || []) {
      const day = pf.profit_date
      const month = day.slice(0, 7)
      ensureBucket(dailyMap, day).profits = roundMoney(ensureBucket(dailyMap, day).profits + Number(pf.amount))
      ensureBucket(monthlyMap, month).profits = roundMoney(ensureBucket(monthlyMap, month).profits + Number(pf.amount))
    }

    for (const w of withdrawals || []) {
      if (w.status === 'completed') {
        const day = w.created_at.slice(0, 10)
        const month = day.slice(0, 7)
        ensureBucket(dailyMap, day).withdrawals = roundMoney(ensureBucket(dailyMap, day).withdrawals + Number(w.amount))
        ensureBucket(monthlyMap, month).withdrawals = roundMoney(ensureBucket(monthlyMap, month).withdrawals + Number(w.amount))
      }
    }

    const daily = Array.from(dailyMap.values()).sort((a, b) => a.period.localeCompare(b.period)).slice(-30)
    const monthly = Array.from(monthlyMap.values()).sort((a, b) => a.period.localeCompare(b.period)).slice(-12)
    const byPackage = Array.from(pkgMap.entries()).map(([name, value]) => ({ name, value }))

    res.json({ daily, monthly, by_package: byPackage })
  } catch (err) {
    next(err)
  }
})

/**
 * Investments Management
 */
router.get('/investments', async (req, res, next) => {
  try {
    const status = typeof req.query.status === 'string' ? req.query.status : ''
    let query = supabaseAdmin
      .from('investments')
      .select('*, profiles!investments_user_id_fkey(full_name, email, phone)')
      .order('created_at', { ascending: false })
      .limit(300)

    if (status && ['pending', 'active', 'completed', 'rejected'].includes(status)) {
      query = query.eq('status', status)
    }

    const { data, error } = await query
    if (error) throw error
    res.json({ investments: data || [] })
  } catch (err) {
    next(err)
  }
})

const processInvSchema = z.object({
  action: z.enum(['approve', 'reject']),
  admin_notes: z.string().trim().max(500).optional().default(''),
})

router.post('/investments/:id/process', async (req, res, next) => {
  try {
    const parsed = processInvSchema.safeParse(req.body)
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid investment action.' })
    }

    const { data, error } = await supabaseAdmin.rpc('admin_process_investment', {
      p_investment_id: req.params.id,
      p_action: parsed.data.action,
      p_admin_id: req.profile.id,
      p_admin_notes: parsed.data.admin_notes,
    })

    if (error) return res.status(400).json({ error: error.message })
    res.json({
      message: `Investment ${parsed.data.action === 'approve' ? 'approved and activated' : 'rejected'}.`,
      investment: data,
    })
  } catch (err) {
    next(err)
  }
})

/**
 * Idempotent Daily Profit Runner
 */
const runProfitSchema = z.object({
  profit_date: z.string().optional(),
})

router.post('/profits/run', async (req, res, next) => {
  try {
    const parsed = runProfitSchema.safeParse(req.body || {})
    const profitDate = parsed.success && parsed.data.profit_date ? parsed.data.profit_date : todayUtcIso()
    if (!isIsoDate(profitDate)) {
      return res.status(400).json({ error: 'Date must be in YYYY-MM-DD format.' })
    }

    const { data, error } = await supabaseAdmin.rpc('run_daily_profit_distribution', {
      p_profit_date: profitDate,
      p_admin_id: req.profile.id,
    })

    if (error) return res.status(400).json({ error: error.message })
    res.json({
      message: 'Daily profit distribution executed safely (idempotent).',
      report: data,
    })
  } catch (err) {
    next(err)
  }
})

/**
 * Withdrawals Management
 */
router.get('/withdrawals', async (req, res, next) => {
  try {
    const status = typeof req.query.status === 'string' ? req.query.status : ''
    let query = supabaseAdmin
      .from('withdrawals')
      .select('*, profiles!withdrawals_user_id_fkey(full_name, email, phone)')
      .order('created_at', { ascending: false })
      .limit(300)

    if (status && ['pending', 'approved', 'processing', 'completed', 'rejected'].includes(status)) {
      query = query.eq('status', status)
    }

    const { data, error } = await query
    if (error) throw error
    res.json({ withdrawals: data || [] })
  } catch (err) {
    next(err)
  }
})

const processWithdrawalSchema = z.object({
  status: z.enum(['approved', 'processing', 'completed', 'rejected']),
  admin_notes: z.string().trim().max(500).optional().default(''),
})

router.post('/withdrawals/:id/process', async (req, res, next) => {
  try {
    const parsed = processWithdrawalSchema.safeParse(req.body)
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid withdrawal status update.' })
    }

    const { data, error } = await supabaseAdmin.rpc('admin_process_withdrawal', {
      p_withdrawal_id: req.params.id,
      p_new_status: parsed.data.status,
      p_admin_id: req.profile.id,
      p_admin_notes: parsed.data.admin_notes,
    })

    if (error) return res.status(400).json({ error: error.message })
    res.json({
      message: `Withdrawal status updated to ${parsed.data.status}.`,
      withdrawal: data,
    })
  } catch (err) {
    next(err)
  }
})

/**
 * Packages Management
 */
router.get('/packages', async (_req, res, next) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('investment_packages')
      .select('*')
      .order('sort_order', { ascending: true })

    if (error) throw error
    res.json({ packages: (data || []).map(computePackageProjection) })
  } catch (err) {
    next(err)
  }
})

const packageSchema = z.object({
  slug: z.string().trim().min(2).max(50).regex(/^[a-z0-9-]+$/).optional(),
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().max(800).default(''),
  amount: z.coerce.number().positive().max(100000000),
  daily_profit_rate: z.coerce.number().min(0).max(25),
  duration_days: z.coerce.number().int().min(1).max(3650),
  status: z.enum(['active', 'inactive']).default('active'),
  is_featured: z.boolean().default(false),
  sort_order: z.coerce.number().int().min(0).max(999).default(10),
  highlights: z.array(z.string().trim().min(1).max(160)).max(10).default([]),
})

router.post('/packages', async (req, res, next) => {
  try {
    const parsed = packageSchema.safeParse(req.body)
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid package fields.' })
    }

    const slug = parsed.data.slug || parsed.data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    const { data, error } = await supabaseAdmin
      .from('investment_packages')
      .insert({ ...parsed.data, slug, amount: roundMoney(parsed.data.amount) })
      .select('*')
      .single()

    if (error) return res.status(400).json({ error: error.message })
    res.status(201).json({ message: 'Package created.', package: computePackageProjection(data) })
  } catch (err) {
    next(err)
  }
})

router.put('/packages/:id', async (req, res, next) => {
  try {
    const parsed = packageSchema.partial().safeParse(req.body)
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid package update.' })
    }

    const update = { ...parsed.data }
    if (update.amount !== undefined) update.amount = roundMoney(update.amount)

    const { data, error } = await supabaseAdmin
      .from('investment_packages')
      .update(update)
      .eq('id', req.params.id)
      .select('*')
      .single()

    if (error) return res.status(400).json({ error: error.message })
    res.json({ message: 'Package updated successfully.', package: computePackageProjection(data) })
  } catch (err) {
    next(err)
  }
})

/**
 * Users & Audited Balance Management
 */
router.get('/users', async (req, res, next) => {
  try {
    const search = typeof req.query.q === 'string' ? req.query.q.trim() : ''
    let query = supabaseAdmin
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(300)

    if (search) {
      const safe = search.replace(/[%_,()]/g, '')
      query = query.or(`email.ilike.%${safe}%,full_name.ilike.%${safe}%,phone.ilike.%${safe}%`)
    }

    const { data, error } = await query
    if (error) throw error
    res.json({ users: data || [] })
  } catch (err) {
    next(err)
  }
})

const adjustBalanceSchema = z.object({
  mode: z.enum(['credit', 'debit']),
  amount: z.coerce.number().positive().max(100000000),
  reason: z.string().trim().min(3, 'Enter an audit reason (min 3 chars)').max(300),
})

router.post('/users/:id/balance', async (req, res, next) => {
  try {
    const parsed = adjustBalanceSchema.safeParse(req.body)
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid balance adjustment.' })
    }

    const { data, error } = await supabaseAdmin.rpc('admin_adjust_balance', {
      p_user_id: req.params.id,
      p_mode: parsed.data.mode,
      p_amount: roundMoney(parsed.data.amount),
      p_reason: parsed.data.reason,
      p_admin_id: req.profile.id,
    })

    if (error) return res.status(400).json({ error: error.message })
    res.json({ message: 'User balance adjusted and recorded in audit ledger.', user: data })
  } catch (err) {
    next(err)
  }
})

const statusSchema = z.object({
  is_active: z.boolean().optional(),
  role: z.enum(['user', 'admin']).optional(),
})

router.patch('/users/:id/status', async (req, res, next) => {
  try {
    const parsed = statusSchema.safeParse(req.body)
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid status update.' })
    }

    if (req.params.id === req.profile.id && (parsed.data.is_active === false || parsed.data.role === 'user')) {
      return res.status(400).json({ error: 'You cannot deactivate or demote your own admin account.' })
    }

    const { data, error } = await supabaseAdmin
      .from('profiles')
      .update(parsed.data)
      .eq('id', req.params.id)
      .select('*')
      .single()

    if (error) return res.status(400).json({ error: error.message })
    res.json({ message: 'User account updated.', user: data })
  } catch (err) {
    next(err)
  }
})

/**
 * Transaction Reports & CSV Export
 */
router.get('/transactions', async (req, res, next) => {
  try {
    const type = typeof req.query.type === 'string' ? req.query.type : ''
    let query = supabaseAdmin
      .from('transactions')
      .select('*, profiles!transactions_user_id_fkey(full_name, email)')
      .order('created_at', { ascending: false })
      .limit(500)

    if (type) query = query.eq('type', type)

    const { data, error } = await query
    if (error) throw error
    res.json({ transactions: data || [] })
  } catch (err) {
    next(err)
  }
})

router.get('/transactions/export', async (req, res, next) => {
  try {
    const type = typeof req.query.type === 'string' ? req.query.type : ''
    let query = supabaseAdmin
      .from('transactions')
      .select('*, profiles!transactions_user_id_fkey(full_name, email)')
      .order('created_at', { ascending: false })
      .limit(2000)

    if (type) query = query.eq('type', type)

    const { data, error } = await query
    if (error) throw error

    const headers = ['Date', 'User Email', 'User Name', 'Type', 'Direction', 'Amount (PKR)', 'Balance After (PKR)', 'Description']
    const lines = [headers.join(',')]
    for (const row of data || []) {
      lines.push(
        [
          csvEscape(row.created_at),
          csvEscape(row.profiles?.email || ''),
          csvEscape(row.profiles?.full_name || ''),
          csvEscape(row.type),
          csvEscape(row.direction),
          csvEscape(row.amount),
          csvEscape(row.balance_after),
          csvEscape(row.description),
        ].join(','),
      )
    }

    res.setHeader('Content-Type', 'text/csv; charset=utf-8')
    res.setHeader('Content-Disposition', `attachment; filename="many-cow-farm-transactions-${todayUtcIso()}.csv"`)
    res.send(lines.join('\n'))
  } catch (err) {
    next(err)
  }
})

/**
 * Contact Inquiries
 */
router.get('/messages', async (_req, res, next) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('contact_messages')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(200)

    if (error) throw error
    res.json({ messages: data || [] })
  } catch (err) {
    next(err)
  }
})

router.patch('/messages/:id', async (req, res, next) => {
  try {
    const parsed = z.object({ status: z.enum(['new', 'read', 'resolved']) }).safeParse(req.body)
    if (!parsed.success) return res.status(400).json({ error: 'Invalid message status.' })

    const { data, error } = await supabaseAdmin
      .from('contact_messages')
      .update({ status: parsed.data.status })
      .eq('id', req.params.id)
      .select('*')
      .single()

    if (error) throw error
    res.json({ message: 'Inquiry updated.', inquiry: data })
  } catch (err) {
    next(err)
  }
})

/**
 * Website Settings
 */
router.get('/settings', async (_req, res, next) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('website_settings')
      .select('*')
      .order('key', { ascending: true })

    if (error) throw error
    res.json({ settings: data || [] })
  } catch (err) {
    next(err)
  }
})

router.put('/settings/:key', async (req, res, next) => {
  try {
    const allowedKeys = ['platform_info', 'financial_rules', 'payment_instructions', 'risk_disclosure']
    const key = req.params.key
    if (!allowedKeys.includes(key)) {
      return res.status(400).json({ error: 'Invalid settings key.' })
    }

    const parsed = z.object({ value: z.record(z.any()) }).safeParse(req.body)
    if (!parsed.success) {
      return res.status(400).json({ error: 'Settings value must be a JSON object.' })
    }

    const { data, error } = await supabaseAdmin
      .from('website_settings')
      .upsert({
        key,
        value: parsed.data.value,
        updated_by: req.profile.id,
        updated_at: new Date().toISOString(),
      })
      .select('*')
      .single()

    if (error) throw error
    res.json({ message: 'Settings saved successfully.', setting: data })
  } catch (err) {
    next(err)
  }
})

export default router
