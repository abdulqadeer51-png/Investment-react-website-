import { Clock, Loader2, Mail, MapPin, Phone, Send } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { usePlatform } from '../../context/PlatformContext'
import { apiRequest } from '../../lib/api'

export function ContactPage() {
  const { settings } = usePlatform()
  const info = settings?.platform_info || {}

  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' })
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const res = await apiRequest('/public/contact', {
        method: 'POST',
        body: form,
        auth: false,
      })
      toast.success(res.message || 'Inquiry submitted successfully!')
      setForm({ name: '', email: '', phone: '', subject: '', message: '' })
    } catch (err) {
      toast.error(err.message || 'Could not submit inquiry right now.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-forest-700">Get In Touch</p>
        <h1 className="font-display mt-2 text-4xl font-bold tracking-tight text-forest-950 sm:text-5xl">
          Contact Many Cow Farm
        </h1>
        <p className="mt-3 text-sm text-slate-600">
          Have questions about our investment packages, farm operations, or withdrawal payouts? Send us a message.
        </p>
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-3xl bg-forest-950 p-7 text-white shadow-xl">
            <h2 className="text-lg font-bold">Farm &amp; Investor Support</h2>
            <p className="mt-2 text-sm text-forest-100/75">
              Our operations team responds to investor inquiries during official business hours.
            </p>

            <ul className="mt-7 space-y-5 text-sm">
              <li className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-gold-300">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-gold-400">Farm Location</p>
                  <p className="mt-0.5 text-forest-100/85">
                    {info.address || 'Agricultural Estate Road, District Sahiwal, Punjab, Pakistan'}
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-gold-300">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-gold-400">Phone / WhatsApp</p>
                  <p className="mt-0.5 text-forest-100/85">{info.support_phone || '+92 300 0000000'}</p>
                </div>
              </li>
              <li className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-gold-300">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-gold-400">Email</p>
                  <p className="mt-0.5 text-forest-100/85">{info.support_email || 'support@manycowfarm.com'}</p>
                </div>
              </li>
              <li className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-gold-300">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-gold-400">Office Hours</p>
                  <p className="mt-0.5 text-forest-100/85">{info.office_hours || 'Mon – Sat, 9:00 AM – 6:00 PM PKT'}</p>
                </div>
              </li>
            </ul>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-[#DCE5DF] bg-white p-6 shadow-sm sm:p-8 lg:col-span-7"
        >
          <h2 className="text-xl font-bold text-forest-950">Send an Inquiry</h2>
          <p className="mt-1 text-xs text-slate-500">All submissions are stored securely and reviewed by farm admins.</p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">Full Name *</label>
              <input
                type="text"
                required
                minLength={2}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Your full name"
                className="w-full rounded-xl border border-[#DCE5DF] px-4 py-2.5 text-sm outline-none focus:border-forest-600 focus:ring-2 focus:ring-forest-600/15"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">Email Address *</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[#DCE5DF] px-4 py-2.5 text-sm outline-none focus:border-forest-600 focus:ring-2 focus:ring-forest-600/15"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">Phone Number</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+92 3XX XXXXXXX"
                className="w-full rounded-xl border border-[#DCE5DF] px-4 py-2.5 text-sm outline-none focus:border-forest-600 focus:ring-2 focus:ring-forest-600/15"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">Subject *</label>
              <input
                type="text"
                required
                minLength={3}
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="Package inquiry / Farm visit"
                className="w-full rounded-xl border border-[#DCE5DF] px-4 py-2.5 text-sm outline-none focus:border-forest-600 focus:ring-2 focus:ring-forest-600/15"
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="mb-1.5 block text-xs font-bold text-slate-700">Message *</label>
            <textarea
              required
              minLength={10}
              rows={5}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Tell us how our team can help you..."
              className="w-full rounded-xl border border-[#DCE5DF] px-4 py-2.5 text-sm outline-none focus:border-forest-600 focus:ring-2 focus:ring-forest-600/15"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-forest-900 px-6 py-3 text-sm font-bold text-white transition hover:bg-forest-800 disabled:opacity-60 sm:w-auto cursor-pointer"
          >
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            {submitting ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      </div>
    </div>
  )
}
