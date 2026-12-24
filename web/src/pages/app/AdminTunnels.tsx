import { t } from '../../i18n'
import { formatDateTime } from '../../lib/utils'
import AdminList, { AdminLink, CopyId, Badge } from './AdminList'

type Tunnel = {
  id: string
  type: string
  localAddress: string
  publicAddress: string
  lastActivity: string | null
  userName: string
  userId: string | null
  accountId: string
}

export default function AdminTunnels() {
  return <AdminList<Tunnel> title={t("Active Tunnels")} endpoint="tunnels" rowKey={r => r.id}
    hint={t("User, address or account ID")}
    filters={['HTTP', 'TCP', 'UDP'].map(protocol => [protocol, protocol, r => r.type === protocol])}
    columns={[
      [t("Public Address"), r => <><Badge>{r.type}</Badge>
        {r.type === 'HTTP' && (r.publicAddress.startsWith('https://') || r.publicAddress.startsWith('http://'))
          ? <a href={r.publicAddress} target="_blank" rel="noopener noreferrer">{r.publicAddress} ↗</a>
          : <code>{r.publicAddress}</code>}
        <CopyId value={r.publicAddress} label={t("Copy address")} /></>],
      [t("Local Address"), r => <code>{r.localAddress}</code>],
      [t("User Name"), r => <>
        {r.userId && <><AdminLink page="users" query={r.userId}>{r.userName.trim() || t("Unknown")}</AdminLink>
          <CopyId value={r.userId} label={t("Copy User ID")} /></>}
        <AdminLink page="accounts" query={r.accountId}>{t("Account")}</AdminLink>
        <CopyId value={r.accountId} label={t("Copy Account ID")} /></>],
      [t("Last Activity"), r => r.lastActivity ? formatDateTime(r.lastActivity) : '—']
    ]}
    action={r => ({
      title: t("Close tunnel?"), label: t("Close tunnel"), dangerous: true,
      message: t("Disconnect {0} from {1}? Active connections will be interrupted.", r.publicAddress, r.localAddress),
      path: `/api/admin/tunnels/${r.id}/close`
    })} />
}
