/*
 * Copyright (c) 2025 AMAK Inc. All rights reserved.
 */

import { requestError, t, language, statusLabel } from '../../i18n'
import { useEffect, useState } from 'react'
import { apiJson } from '../../lib/api'
import { useAuth } from '../../auth/AuthContext'
import { usePageTitle } from '../../components/PageHeader'
import { UserGroupIcon, UserPlusIcon, XMarkIcon, TrashIcon, ArrowPathIcon } from '@heroicons/react/24/outline'
import { AlertModal, ConfirmModal } from '../../components/Modal'

type Member = {
  id: string
  email: string
  firstName: string | null
  lastName: string | null
  avatarUrl: string | null
  roles: string[]
  joinedAt: string
}

type Invitation = {
  id: string
  email: string
  invitedBy: string
  createdAt: string
  expiresAt: string
}

export default function Team() {
  const { user } = useAuth()
  usePageTitle(t("Team Management"))
  
  const [members, setMembers] = useState<Member[]>([])
  const [invitations, setInvitations] = useState<Invitation[]>([])
  const [loading, setLoading] = useState(true)
  const [email, setEmail] = useState('')
  const [inviting, setInviting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Dialogs
  const [alertState, setAlertState] = useState<{ isOpen: boolean, title: string, message: string }>({
    isOpen: false, title: '', message: ''
  })
  const [cancelId, setCancelId] = useState<string | null>(null)
  const [removeMemberId, setRemoveMemberId] = useState<string | null>(null)

  const isTeamPlan = user?.plan === 'team'
  const isAccountAdmin = user?.roles?.some(r => r === 'ACCOUNT_ADMIN' || r === 'ADMIN')

  useEffect(() => {
    if (isTeamPlan) {
      void loadData()
    } else {
      setLoading(false)
    }
  }, [isTeamPlan])

  async function loadData() {
    setLoading(true)
    try {
      const promises: [Promise<Member[]>, Promise<Invitation[]> | null] = [
        apiJson<Member[]>('/api/team/members'),
        isAccountAdmin ? apiJson<Invitation[]>('/api/team/invitations') : Promise.resolve([])
      ]
      const [m, i] = await Promise.all(promises)
      setMembers(m)
      if (i) setInvitations(i)
    } catch (err) {
      console.error('Failed to load team data', err)
    } finally {
      setLoading(false)
    }
  }

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault()
    if (!email) return
    
    setInviting(true)
    setError(null)
    try {
      await apiJson('/api/team/invitations', {
        method: 'POST',
        body: JSON.stringify({ email })
      })
      setEmail('')
      void loadData()
    } catch (err: any) {
      setError(requestError(err, t("Failed to send invitation")))
    } finally {
      setInviting(false)
    }
  }

  async function confirmCancelInvitation() {
    if (!cancelId) return
    
    try {
      await apiJson(`/api/team/invitations/${cancelId}`, { method: 'DELETE' })
      setCancelId(null)
      void loadData()
    } catch (err: any) {
      setAlertState({ 
        isOpen: true, 
        title: t("Error"),
        message: requestError(err, t("Failed to cancel invitation"))
      })
    }
  }

  async function handleResendInvitation(id: string) {
    try {
      await apiJson(`/api/team/invitations/${id}/resend`, { method: 'POST' })
      setAlertState({
        isOpen: true,
        title: t("Success"),
        message: t("Invitation has been resent successfully.")
      })
      void loadData()
    } catch (err: any) {
      setAlertState({
        isOpen: true,
        title: t("Error"),
        message: requestError(err, t("Failed to resend invitation"))
      })
    }
  }

  async function confirmRemoveMember() {
    if (!removeMemberId) return
    
    try {
      await apiJson(`/api/team/members/${removeMemberId}`, { method: 'DELETE' })
      setRemoveMemberId(null)
      void loadData()
    } catch (err: any) {
      setAlertState({ 
        isOpen: true, 
        title: t("Error"),
        message: requestError(err, t("Failed to remove member"))
      })
    }
  }

  if (!isTeamPlan) {
    return (
      <div className="max-w-6xl">
        <div className="bg-white border border-line rounded-xl p-8 text-center">
          <UserGroupIcon className="w-12 h-12 text-quiet mx-auto mb-4" />
          <h2 className="text-xl font-bold text-ink mb-2">{t("Team plan required")}</h2>
          <p className="text-muted mb-6">{t("Team features like inviting members and shared tunnel limits are only available on the Team plan.")}</p>
          <a href="/app/billing" className="inline-flex items-center justify-center px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors">{t("Upgrade to Team Plan")}</a>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl space-y-8">
      <AlertModal 
        isOpen={alertState.isOpen} 
        title={alertState.title} 
        message={alertState.message} 
        onClose={() => setAlertState({ ...alertState, isOpen: false })} 
      />
      <ConfirmModal 
        isOpen={!!cancelId} 
        title={t("Cancel Invitation")}
        message={t("Are you sure you want to cancel this invitation?")}
        onClose={() => setCancelId(null)} 
        onConfirm={() => void confirmCancelInvitation()}
        isDangerous={true}
      />
      <ConfirmModal 
        isOpen={!!removeMemberId} 
        title={t("Remove Member")}
        message={t("Are you sure you want to remove this member from your account? They will lose access to all shared resources.")}
        onClose={() => setRemoveMemberId(null)} 
        onConfirm={() => void confirmRemoveMember()}
        isDangerous={true}
      />
      
      {/* Invite Section */}
      {isAccountAdmin && (
        <div className="bg-white border border-line rounded-xl p-6">
          <h3 className="text-lg font-bold text-ink mb-4 flex items-center gap-2">
            <UserPlusIcon className="w-5 h-5 text-brand" />{t("Invite Team Member")}</h3>
          <form onSubmit={handleInvite} className="flex flex-col sm:flex-row gap-3">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="colleague@example.com"
              required
              className="flex-1 bg-canvas border border-line rounded-lg px-4 py-2 text-ink focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
            />
            <button
              type="submit"
              disabled={inviting}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-6 py-2 rounded-lg font-medium transition-colors"
            >
              {inviting ? t("Sending...") : t("Send Invite")}
            </button>
          </form>
          {error && <p className="mt-2 text-red-700 text-sm">{error}</p>}
        </div>
      )}

      {/* Members List */}
      <div className="bg-white border border-line rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-line bg-white">
          <h3 className="text-lg font-bold text-ink">{t("Team Members")}</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="record-table min-w-full text-left text-sm">
            <thead className="bg-white text-muted uppercase font-medium tracking-wider">
              <tr>
                <th className="px-6 py-4">{t("User")}</th>
                <th className="px-6 py-4">{t("Roles")}</th>
                <th className="px-6 py-4">{t("Joined")}</th>
                <th className="px-6 py-4 text-right">{t("Actions")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {loading ? (
                <tr>
                   <td colSpan={4} className="px-6 py-12 text-center text-quiet">{t("Loading members...")}</td>
                </tr>
              ) : members.map((m) => (
                <tr key={m.id} className="hover:bg-canvas transition-colors">
                  <td data-label={t("User")} className="px-6 py-4">
                    <div className="flex min-w-0 items-center gap-2">
                      {m.avatarUrl ? (
                        <img src={m.avatarUrl} alt={t("{0}'s avatar", m.firstName || m.email)} className="w-8 h-8 rounded-full" />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-canvas flex items-center justify-center text-xs font-bold text-muted">
                          {m.firstName?.[0] || m.email[0].toUpperCase()}
                        </div>
                      )}
                      <div>
                        <div className="text-ink font-medium">
                          {m.firstName} {m.lastName}
                          {m.id === user?.id && <span className="ml-2 text-[10px] bg-canvas text-muted px-1.5 py-0.5 rounded uppercase">{t("You")}</span>}
                        </div>
                        <div className="text-quiet text-xs">{m.email}</div>
                      </div>
                    </div>
                  </td>
                  <td data-label={t("Roles")} className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {m.roles.map(r => (
                        <span key={r} className={`text-[10px] px-1.5 py-0.5 rounded uppercase font-bold ${
                          r === 'ACCOUNT_ADMIN' ? 'bg-indigo-500/10 text-brand border border-indigo-500/20' : 'bg-canvas text-muted'
                        }`}>
                          {statusLabel(r)}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td data-label={t("Joined")} className="px-6 py-4 text-muted text-xs">
                    {new Date(m.joinedAt).toLocaleDateString(language === 'ru' ? 'ru-RU' : 'en-US')}
                  </td>
                  <td data-label={t("Actions")} className="px-6 py-4 text-right">
                    {isAccountAdmin && m.id !== user?.id && (
                      <button
                        onClick={() => setRemoveMemberId(m.id)}
                        className="text-quiet hover:text-red-700 p-1 rounded-lg transition-colors"
                        title={t("Remove member")}
                      >
                        <TrashIcon className="w-5 h-5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pending Invitations */}
      {isAccountAdmin && invitations.length > 0 && (
        <div className="bg-white border border-line rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-line bg-white">
            <h3 className="text-lg font-bold text-ink">{t("Pending Invitations")}</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="record-table min-w-full text-left text-sm">
              <thead className="bg-white text-muted uppercase font-medium tracking-wider">
                <tr>
                  <th className="px-6 py-4">{t("Email")}</th>
                  <th className="px-6 py-4">{t("Invited By")}</th>
                  <th className="px-6 py-4">{t("Expires")}</th>
                  <th className="px-6 py-4"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {invitations.map((i) => (
                  <tr key={i.id} className="hover:bg-canvas transition-colors">
                    <td data-label={t("Email")} className="px-6 py-4 text-ink font-medium">{i.email}</td>
                    <td data-label={t("Invited By")} className="px-6 py-4 text-muted">{i.invitedBy}</td>
                    <td data-label={t("Expires")} className="px-6 py-4 text-muted text-xs">
                      {new Date(i.expiresAt).toLocaleDateString(language === 'ru' ? 'ru-RU' : 'en-US')}
                    </td>
                    <td data-label={t("Actions")} className="px-6 py-4 text-right">
                      {isAccountAdmin && (
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => void handleResendInvitation(i.id)}
                            className="text-quiet hover:text-brand p-1 rounded-lg transition-colors"
                            title={t("Resend invitation")}
                          >
                            <ArrowPathIcon className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => setCancelId(i.id)}
                            className="text-quiet hover:text-red-700 p-1 rounded-lg transition-colors"
                            title={t("Cancel invitation")}
                          >
                            <XMarkIcon className="w-5 h-5" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
