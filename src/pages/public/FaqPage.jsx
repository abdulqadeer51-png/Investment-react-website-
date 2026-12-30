import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

const FAQ_ITEMS = [
  {
    category: 'Returns & Risk',
    q: 'Are the daily profits and total returns guaranteed?',
    a: 'No. All daily profit rates and total projected returns displayed on Many Cow Farm are illustrative planning estimates configured by farm management. Actual returns depend on live farm performance, milk yield, feed and veterinary costs, livestock health, and market prices.',
  },
  {
    category: 'Packages',
    q: 'What investment packages are available?',
    a: 'We currently offer four structured packages: Starter (Rs. 10,000), Silver (Rs. 25,000), Gold (Rs. 50,000), and Premium (Rs. 100,000). Administrators can adjust rates, durations, or availability at any time—changes only affect future requests, never already-approved investments.',
  },
  {
    category: 'Packages',
    q: 'How does investment approval work?',
    a: 'After selecting a package and transferring funds via your chosen payment method (Easypaisa, JazzCash, or Bank Transfer), submit the transaction reference ID in your dashboard. An administrator verifies the payment and approves the request before daily tracking begins.',
  },
  {
    category: 'Daily Profits',
    q: 'Can the same investment receive duplicate daily profit credits?',
    a: 'No. Our PostgreSQL database enforces a strict UNIQUE constraint on (investment_id, profit_date). Even if the profit distribution job runs more than once for the same calendar day, duplicate credits are impossible.',
  },
  {
    category: 'Daily Profits',
    q: 'How are daily profit amounts calculated?',
    a: 'Profit calculations run exclusively on the backend server using exact DECIMAL/NUMERIC precision: ROUND((amount × daily_profit_rate) / 100, 2). Client browsers never calculate or alter balances.',
  },
  {
    category: 'Withdrawals',
    q: 'Which withdrawal methods are supported?',
    a: 'You can request withdrawals to Easypaisa, JazzCash, or any Pakistani bank account (including IBAN). You can save your default payout details under Profile Settings for faster requests.',
  },
  {
    category: 'Withdrawals',
    q: 'What do the withdrawal statuses mean?',
    a: 'Pending: Request received and funds safely reserved from your balance. Approved: Reviewed and approved for payout. Processing: Payment dispatch underway. Completed: Funds sent and finalized. Rejected: Request declined and reserved funds automatically refunded to your available balance.',
  },
  {
    category: 'Security',
    q: 'Are user and admin dashboards separated?',
    a: 'Yes. The Admin Console uses a separate layout, route tree (/admin/*), dedicated login page (/admin/login), and strict server-side role verification against PostgreSQL. Standard users can never access administrative APIs.',
  },
]

const CATEGORIES = ['All', ...Array.from(new Set(FAQ_ITEMS.map((i) => i.category)))]

export function FaqPage() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [openIndex, setOpenIndex] = useState(0)

  const filtered = useMemo(() => {
    return FAQ_ITEMS.filter((item) => {
      const catMatch = category === 'All' || item.category === category
      const qLower = query.trim().toLowerCase()
      const textMatch = !qLower || item.q.toLowerCase().includes(qLower) || item.a.toLowerCase().includes(qLower)
      return catMatch && textMatch
    })
  }, [category, query])

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="text-center">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-forest-700">Help Center</p>
        <h1 className="font-display mt-2 text-4xl font-bold tracking-tight text-forest-950 sm:text-5xl">
          Frequently Asked Questions
        </h1>
        <p className="mt-3 text-sm text-slate-600">
          Clear answers about farm packages, projected returns, ledger security, and payouts.
        </p>
      </div>

      {/* Search & Filter */}
      <div className="mt-10 space-y-4">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-4 h-4.5 w-4.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search questions (e.g., withdrawals, duplicate, guaranteed)..."
            className="w-full rounded-2xl border border-[#DCE5DF] bg-white py-3.5 pr-4 pl-11 text-sm text-forest-950 shadow-xs outline-none focus:border-forest-600 focus:ring-2 focus:ring-forest-600/15"
          />
        </div>

        <div className="flex flex-wrap justify-center gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition cursor-pointer ${
                category === cat
                  ? 'bg-forest-900 text-gold-300'
                  : 'border border-[#DCE5DF] bg-white text-slate-600 hover:border-forest-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Accordion */}
      <div className="mt-8 space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#CBD8D0] bg-white p-10 text-center text-sm text-slate-500">
            No matching questions found. Try a different keyword or{' '}
            <Link to="/contact" className="font-bold text-forest-800 underline">
              contact our farm team
            </Link>
            .
          </div>
        ) : (
          filtered.map((item, idx) => {
            const isOpen = openIndex === idx
            return (
              <div
                key={item.q}
                className="overflow-hidden rounded-2xl border border-[#DCE5DF] bg-white shadow-xs"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left cursor-pointer"
                >
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-gold-600">
                      {item.category}
                    </span>
                    <h3 className="mt-0.5 text-sm font-bold text-forest-950 sm:text-base">{item.q}</h3>
                  </div>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-forest-700 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-slate-100 px-6 py-4 text-sm leading-relaxed text-slate-600">
                        {item.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })
        )}
      </div>

      <div className="mt-12 rounded-3xl bg-forest-900 p-8 text-center text-white">
        <h2 className="text-xl font-bold">Still have a question?</h2>
        <p className="mt-2 text-sm text-forest-100/80">
          Reach out to our investor relations desk for package details, farm visits, or payout support.
        </p>
        <Link
          to="/contact"
          className="mt-5 inline-flex rounded-xl bg-gold-500 px-6 py-2.5 text-sm font-extrabold text-forest-950 hover:bg-gold-400"
        >
          Contact Support
        </Link>
      </div>
    </div>
  )
}
