import { t } from '../../i18n'
import { formatDateTime } from '../../lib/utils'
import AdminList, { AdminLink, CopyId, Badge } from './AdminList'
import { useAuth } from '../../auth/AuthContext'
import { accountAction } from './AdminAccounts'

type Member = {
  id: string
  name: string
  email: string
  createdAt: string
  accountId: string
  accountName: string
  activeTunnels: number
  blocked: boolean
}

export default function AdminUsers() {
  const { user } = useAuth()
  return <AdminList<Member> title={t("Users")} endpoint="users" rowKey={r => r.id + r.accountId}
    hint={t("Name, email, account or ID")}
    note={t("One row per account membership")}
    filters={[
      ['live', t("With active tunnels"), r => r.activeTunnels > 0],
      ['blocked', t("Blocked accounts"), r => r.blocked]
    ]}
    columns={[
      [t("User Name"), r => <><strong>{r.name.trim() || r.email}</strong><small>{r.email}</small><CopyId value={r.id} label={t("Copy ID")} /></>],
      [t("Account"), r => <><AdminLink page="accounts" query={r.accountId}>{r.accountName || r.accountId}</AdminLink>
        {r.blocked && <Badge tone="bad">{t("Blocked")}</Badge>}
        <CopyId value={r.accountId} label={t("Copy Account ID")} /></>],
      [t("Account tunnels"), r => <AdminLink page="tunnels" query={r.accountId}>{r.activeTunnels}</AdminLink>],
      [t("Created at"), r => formatDateTime(r.createdAt)]
    ]}
    action={r => user?.accountId === r.accountId ? null : accountAction(r.accountId, r.accountName || r.accountId, r.blocked)} />
}
