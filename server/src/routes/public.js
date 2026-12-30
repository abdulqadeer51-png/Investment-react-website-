import { Router } from 'express'
import { z } from 'zod'
import { isSupabaseConfigured } from '../config/env.js'
import { assertSupabaseConfigured, supabaseAdmin } from '../config/supabase.js'
import { computePackageProjection } from '../lib/finance.js'

const router = Router()

router.get('/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'many-cow-farm-api',
    supabaseConfigured: isSupabaseConfigured,
    timestamp: new Date().toISOString(),
  })
})

router.get('/packages', async (_req, res, next) => {
  try {
    if (!assertSupabaseConfigured(res)) return

    const { data, error } = await supabaseAdmin
      .from('investment_packages')
      .select('*')
      .eq('status', 'active')
      .order('sort_order', { ascending: true })

    if (error) throw error

    res.json({
      packages: (data || []).map(computePackageProjection),
    })
  } catch (err) {
    next(err)
  }
})

router.get('/settings', async (_req, res, next) => {
  try {
    if (!assertSupabaseConfigured(res)) return

    const { data, error } = await supabaseAdmin
      .from('website_settings')
      .select('key, value')

    if (error) throw error

    const settings = {}
    for (const row of data || []) {
      settings[row.key] = row.value
    }

    res.json({ settings })
  } catch (err) {
    next(err)
  }
})

const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  phone: z.string().trim().max(40).optional().default(''),
  subject: z.string().trim().min(3).max(160),
  message: z.string().trim().min(10).max(3000),
})

router.post('/contact', async (req, res, next) => {
  try {
    if (!assertSupabaseConfigured(res)) return

    const parsed = contactSchema.safeParse(req.body)
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Please check your contact form fields.',
        details: parsed.error.flatten().fieldErrors,
      })
    }

    const { data, error } = await supabaseAdmin
      .from('contact_messages')
      .insert(parsed.data)
      .select('id, created_at')
      .single()

    if (error) throw error

    res.status(201).json({
      message: 'Thank you for contacting Many Cow Farm. Our support team will respond shortly.',
      inquiry: data,
    })
  } catch (err) {
    next(err)
  }
})

export default router
