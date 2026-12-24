import { language, t } from '../../i18n'
import { formatDateTime } from '../../lib/utils'
import AdminList, { AdminLink, CopyId, Badge } from './AdminList'

type Payment = {
  eventId: string
  invoiceId: string
  customerId: string | null
  accountName: string | null
  accountId: string | null
  createdAt: string
  amount: number
  currency: string
  attempt: number | null
  succeeded: boolean
  notification: 'sent' | 'pending' | 'failed' | 'none'
}

function amount({ amount, currency }: Pick<Payment, 'amount' | 'currency'>) {
  const format = new Intl.NumberFormat(language, { style: 'currency', currency, currencyDisplay: 'code' })
  const digits = ['ISK', 'UGX'].includes(currency) ? 2 : format.resolvedOptions().maximumFractionDigits ?? 2
  return format.format(amount / 10 ** digits)
}

function summary(payments: Payment[]) {
  const paid = new Map<string, number>()
  for (const p of payments) {
    if (p.succeeded) paid.set(p.currency, (paid.get(p.currency) ?? 0) + p.amount)
  }
  const totals = [...paid].map(([currency, value]) => amount({ currency, amount: value }))
  const failed = payments.filter(p => !p.succeeded).length
  return <div className="mb-4 grid gap-3 sm:grid-cols-2">
    <div className="rounded-xl border border-line bg-white p-4">
      <p className="text-sm text-muted">{t("Paid before refunds")}</p>
      <strong className="text-xl text-emerald-700">{totals.join(' · ') || '—'}</strong>
    </div>
    <div className="rounded-xl border border-line bg-white p-4">
      <p className="text-sm text-muted">{t("Failed attempts")}</p>
      <strong className="text-xl text-red-700">{failed}</strong>
    </div>
  </div>
}

export default function AdminPayments() {
  const alerts = {
    sent: t("Sent"), failed: t("Send failed"),
    pending: t("Queued"), none: '—'
  }
  return <AdminList<Payment> title={t("Payments")} endpoint="payments" summary={summary} rowKey={r => r.eventId}
    hint={t("Invoice, customer or account")}
    note={t("Latest 500 live attempts matching your search. Retries count separately.")}
    filters={[
      ['failed', t("Failed attempts"), r => !r.succeeded],
      ['paid', t("Successful payments"), r => r.succeeded],
      ['unsent', t("Email delivery problems"), r => r.notification === 'failed']
    ]}
    columns={[
      [t("Date"), r => formatDateTime(r.createdAt)],
      [t("Result"), r => <><Badge tone={r.succeeded ? 'good' : 'bad'}>
        {r.succeeded ? t("Paid") : t("Failed")}</Badge>
        <strong>{amount(r)}</strong>{r.attempt != null && <small>{t("Attempt {0}", r.attempt)}</small>}</>],
      [t("Account"), r => <>
        {r.accountId ? <AdminLink page="accounts" query={r.accountId}>{r.accountName || r.accountId}</AdminLink> : t("Not linked")}
        <small>{r.customerId}</small></>],
      [t("Stripe invoice"), r => <><AdminLink page="payments" query={r.invoiceId}>{r.invoiceId}</AdminLink>
        <CopyId value={r.invoiceId} label={t("Copy ID")} /></>],
      [t("Admin email"), r => <span className={r.notification === 'failed' ? 'text-red-700' : ''}>{alerts[r.notification]}</span>]
    ]} />
}
