import { Inbox, Loader2 } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { EmptyState } from '../../components/EmptyState'
import { StatusBadge } from '../../components/StatusBadge'
import { apiRequest } from '../../lib/api'
import { formatDateTime } from '../../lib/format'

export function AdminMessagesPage() {
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await apiRequest('/admin/messages')
      setMessages(res.messages || [])
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    apiRequest('/admin/messages')
      .then((res) => {
        if (active) setMessages(res.messages || [])
      })
      .catch((err) => {
        if (active) toast.error(err.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const setStatus = async (id, status) => {
    try {
      await apiRequest(`/admin/messages/${id}`, { method: 'PATCH', body: { status } })
      toast.success(`Inquiry marked as ${status}.`)
      load()
    } catch (err) {
      toast.error(err.message)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-forest-950">Contact Inquiries</h1>
        <p className="text-sm text-slate-500">Messages submitted through the public Contact Us page.</p>
      </div>

      {loading ? (
        <div className="flex h-48 items-center justify-center">
          <Loader2 className="h-5 w-5 animate-spin text-forest-700" />
        </div>
      ) : messages.length === 0 ? (
        <EmptyState icon={Inbox} title="No contact inquiries yet" description="Visitor and investor messages will arrive here." />
      ) : (
        <div className="space-y-4">
          {messages.map((m) => (
            <div key={m.id} className="rounded-2xl border border-[#DCE5DF] bg-white p-5 shadow-xs">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h3 className="text-sm font-bold text-forest-950">{m.subject}</h3>
                    <StatusBadge status={m.status} />
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {m.name} ({m.email}{m.phone ? ` · ${m.phone}` : ''}) — {formatDateTime(m.created_at)}
                  </p>
                </div>
                <div className="flex gap-1.5">
                  {m.status !== 'read' && (
                    <button
                      type="button"
                      onClick={() => setStatus(m.id, 'read')}
                      className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-1 text-[11px] font-bold text-sky-800 cursor-pointer"
                    >
                      Mark Read
                    </button>
                  )}
                  {m.status !== 'resolved' && (
                    <button
                      type="button"
                      onClick={() => setStatus(m.id, 'resolved')}
                      className="rounded-lg bg-emerald-700 px-3 py-1 text-[11px] font-bold text-white cursor-pointer"
                    >
                      Resolve
                    </button>
                  )}
                </div>
              </div>
              <p className="mt-3 rounded-xl bg-forest-50/50 p-3.5 text-sm text-slate-700 whitespace-pre-wrap">
                {m.message}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
