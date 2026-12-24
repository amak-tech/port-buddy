import { statusLabel, t } from '../../i18n'
import { formatDateTime } from '../../lib/utils'
import AdminList, { AdminLink, CopyId, Badge } from './AdminList'
import { useAuth } from '../../auth/AuthContext'

type Account = {
  accountId: string
  name: string
  plan: string
  extraTunnels: number
  activeTunnels: number
  blocked: boolean
  createdAt: string
  subscriptionStatus: string | null
}

export function accountAction(accountId: string, name: string, blocked: boolean) {
  return {
    title: blocked ? t("Unblock account?") : t("Block account?"),
    label: blocked ? t("Unblock") : t("Block"),
    message: blocked ? t("Restore access to {0}?", name)
      : t("Block {0}? All members will lose access. Active tunnels will close and their client IPs will be blocked.", name),
    path: `/api/admin/accounts/${accountId}/${blocked ? 'unblock' : 'block'}`,
    dangerous: !blocked
  }
}

export default function AdminAccounts() {
  const { user } = useAuth()
  return <AdminList<Account> title={t("Accounts")} endpoint="accounts" rowKey={r => r.accountId}
    hint={t("Search by name or ID...")}
    filters={[
      ['overdue', t("Past due"), r => r.subscriptionStatus === 'past_due'],
      ['team', 'Team', r => r.plan.toUpperCase() === 'TEAM'],
      ['extras', t("With extra tunnels"), r => r.extraTunnels > 0],
      ['live', t("With active tunnels"), r => r.activeTunnels > 0],
      ['blocked', t("Blocked accounts"), r => r.blocked]
    ]}
    columns={[
      [t("Account"), r => <><strong>{r.name}</strong><CopyId value={r.accountId} label={t("Copy ID")} />
        <AdminLink page="users" query={r.accountId}>{t("Users")}</AdminLink></>],
      [t("Plan"), r => <>{r.plan}{r.extraTunnels > 0 && <small>{t("+{0} extra tunnels", r.extraTunnels)}</small>}</>],
      [t("Subscription"), r => <>{r.blocked && <Badge tone="bad">{t("Blocked")}</Badge>}
        {r.subscriptionStatus && <Badge tone={r.subscriptionStatus === 'active' ? 'good' : 'bad'}>{statusLabel(r.subscriptionStatus)}</Badge>}
        <AdminLink page="payments" query={r.accountId}>{t("Payments")}</AdminLink></>],
      [t("Active tunnels"), r => <AdminLink page="tunnels" query={r.accountId}>{r.activeTunnels}</AdminLink>],
      [t("Created at"), r => formatDateTime(r.createdAt)]
    ]}
    action={r => user?.accountId === r.accountId ? null : accountAction(r.accountId, r.name, r.blocked)} />
}
