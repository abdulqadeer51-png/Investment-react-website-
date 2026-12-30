import { AlertTriangle, FileText, ShieldCheck } from 'lucide-react'
import { usePlatform } from '../../context/PlatformContext'

const RISK_SECTIONS = [
  {
    title: '1. Projected Returns Are Not Guaranteed',
    body: 'All daily profit rates, estimated daily earnings, and total projected returns displayed across Many Cow Farm are forward-looking estimates based on agricultural planning models. They do not represent guaranteed, fixed, insured, or risk-free returns unless explicitly supported by a legally executed and financially substantiated agreement.',
  },
  {
    title: '2. Operational & Livestock Risks',
    body: 'Cattle farming and dairy operations involve inherent real-world risks including animal health events, disease outbreaks, seasonal milk yield fluctuations, breeding outcomes, extreme weather, and rising costs of fodder, medicine, utilities, or logistics.',
  },
  {
    title: '3. Capital & Liquidity Considerations',
    body: 'Funds committed to an active farm cycle support ongoing agricultural operations. Investors should only participate with capital they can afford to commit for the stated package duration and should understand that agricultural assets carry liquidity constraints.',
  },
  {
    title: '4. Market & Regulatory Factors',
    body: 'Changes in local dairy market pricing, inflation, government agricultural policies, taxation, or payment rail availability (Easypaisa, JazzCash, or banking channels) may affect farm profitability and payout timelines.',
  },
  {
    title: '5. Platform Verification & Record Keeping',
    body: 'Many Cow Farm enforces server-side financial calculations, atomic PostgreSQL transactions, duplicate-profit prevention constraints, and audited admin approvals. However, software ledger accuracy does not eliminate underlying agricultural or business risk.',
  },
]

export function RiskDisclosurePage() {
  const { settings } = usePlatform()
  const fullNotice = settings?.risk_disclosure?.full_notice

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3 text-gold-600">
        <AlertTriangle className="h-6 w-6" />
        <span className="text-xs font-bold uppercase tracking-[0.2em]">Transparency &amp; Terms</span>
      </div>
      <h1 className="font-display mt-2 text-4xl font-bold tracking-tight text-forest-950">
        Investment Risk Disclosure &amp; Terms
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-slate-600">
        Please read these disclosures carefully before submitting any investment request on Many Cow Farm.
      </p>

      {fullNotice && (
        <div className="mt-8 rounded-2xl border border-gold-300 bg-gold-50 p-6 text-sm leading-relaxed text-slate-800">
          {fullNotice}
        </div>
      )}

      <div className="mt-8 space-y-5">
        {RISK_SECTIONS.map((sec) => (
          <div key={sec.title} className="rounded-2xl border border-[#DCE5DF] bg-white p-6 shadow-xs">
            <div className="flex items-center gap-2.5 text-forest-950">
              <FileText className="h-4.5 w-4.5 text-forest-700" />
              <h2 className="text-base font-bold">{sec.title}</h2>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{sec.body}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 flex items-start gap-3 rounded-2xl border border-forest-200 bg-forest-50 p-5 text-xs leading-relaxed text-forest-900">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-forest-700" />
        <p>
          By checking the risk acknowledgment box during investment submission, you confirm that you have read this
          disclosure, understand that returns depend on actual farm performance, and participate voluntarily after
          evaluating your personal financial circumstances.
        </p>
      </div>
    </div>
  )
}
