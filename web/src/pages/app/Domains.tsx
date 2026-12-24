import { requestError, t, language } from '../../i18n'
import { useEffect, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'
import { usePageTitle } from '../../components/PageHeader'
import { GlobeAltIcon, PlusIcon, TrashIcon, PencilIcon, CheckIcon, XMarkIcon, LockClosedIcon, LockOpenIcon } from '@heroicons/react/24/outline'
import { apiJson } from '../../lib/api'
import { AlertModal, ConfirmModal, Modal } from '../../components/Modal'

interface Domain {
  id: string
  subdomain: string
  domain: string
  customDomain: string | null
  cnameVerified: boolean
  sslActive: boolean
  passcodeProtected: boolean
  createdAt: string
  updatedAt: string
}

export default function Domains() {
  const { user } = useAuth()
  usePageTitle(t("Domains"))
  
  const [domains, setDomains] = useState<Domain[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editValue, setEditValue] = useState('')
  const [creating, setCreating] = useState(false)

  // Custom Domain state
  const [customDomainDomainId, setCustomDomainDomainId] = useState<string | null>(null)
  const [customDomainValue, setCustomDomainValue] = useState('')
  const [customDomainSaving, setCustomDomainSaving] = useState(false)
  const [customDomainRemoving, setCustomDomainRemoving] = useState(false)
  const [verifyingCname, setVerifyingCname] = useState(false)

  // Passcode modal state
  const [passcodeDomainId, setPasscodeDomainId] = useState<string | null>(null)
  const [pass1, setPass1] = useState('')
  const [passSaving, setPassSaving] = useState(false)
  const [passRemoving, setPassRemoving] = useState(false)

  // Dialog states
  const [alertState, setAlertState] = useState<{ isOpen: boolean, title: string, message: string }>({ 
    isOpen: false, 
    title: '', 
    message: '' 
  })
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const fetchDomains = async () => {
    try {
      const data = await apiJson<Domain[]>('/api/domains')
      setDomains(data)
    } catch (err) {
      setError(t("Failed to load domains"))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDomains()
  }, [])

  const handleAdd = async () => {
    setCreating(true)
    try {
      const newDomain = await apiJson<Domain>('/api/domains', { method: 'POST' })
      setDomains([...domains, newDomain])
    } catch (err: any) {
        setAlertState({ 
            isOpen: true, 
            title: t("Error"),
            message: requestError(err, t("Failed to add domain"))
        })
    } finally {
        setCreating(false)
    }
  }
  
  const handleEditStart = (domain: Domain) => {
      setEditingId(domain.id)
      setEditValue(domain.subdomain)
  }
  
  const handleEditCancel = () => {
      setEditingId(null)
      setEditValue('')
  }

  const handleEditSave = async (id: string) => {
      try {
          const updated = await apiJson<Domain>(`/api/domains/${id}`, {
              method: 'PUT',
              body: JSON.stringify({ subdomain: editValue })
          })
          setDomains(domains.map(d => d.id === id ? updated : d))
          setEditingId(null)
      } catch (err: any) {
          setAlertState({ 
            isOpen: true, 
            title: t("Error"),
            message: requestError(err, t("Failed to update domain"))
        })
      }
  }
  
  const handleDeleteClick = (id: string) => {
      setDeleteId(id)
  }

  const handleConfirmDelete = async () => {
      if (!deleteId) return
      try {
          await apiJson(`/api/domains/${deleteId}`, { method: 'DELETE' })
          setDomains(domains.filter(d => d.id !== deleteId))
      } catch (err: any) {
          setAlertState({ 
            isOpen: true, 
            title: t("Error"),
            message: requestError(err, t("Failed to delete domain"))
        })
      } finally {
          setDeleteId(null)
      }
  }

  const handleCustomDomainClick = (domain: Domain) => {
    setCustomDomainDomainId(domain.id)
    setCustomDomainValue(domain.customDomain || '')
  }

  const handleCustomDomainSave = async () => {
    if (!customDomainDomainId) return
    setCustomDomainSaving(true)
    try {
      const updated = await apiJson<Domain>(`/api/domains/${customDomainDomainId}/custom-domain`, {
        method: 'PUT',
        body: JSON.stringify({ customDomain: customDomainValue })
      })
      setDomains(domains.map(d => d.id === customDomainDomainId ? updated : d))
      setCustomDomainDomainId(null)
    } catch (err: any) {
      setAlertState({
        isOpen: true,
        title: t("Error"),
        message: requestError(err, t("Failed to update custom domain"))
      })
    } finally {
      setCustomDomainSaving(false)
    }
  }

  const handleCustomDomainRemove = async () => {
    if (!customDomainDomainId) return
    setCustomDomainRemoving(true)
    try {
      await apiJson(`/api/domains/${customDomainDomainId}/custom-domain`, {
        method: 'DELETE'
      })
      setDomains(domains.map(d => d.id === customDomainDomainId ? { ...d, customDomain: null, cnameVerified: false } : d))
      setCustomDomainDomainId(null)
    } catch (err: any) {
      setAlertState({
        isOpen: true,
        title: t("Error"),
        message: requestError(err, t("Failed to remove custom domain"))
      })
    } finally {
      setCustomDomainRemoving(false)
    }
  }

  const handleVerifyCname = async (id: string) => {
    setVerifyingCname(true)
    try {
      const updated = await apiJson<Domain>(`/api/domains/${id}/verify-cname`, { method: 'POST' })
      setDomains(domains.map(d => d.id === id ? updated : d))
      setAlertState({
        isOpen: true,
        title: t("Success"),
        message: t("CNAME verified successfully! SSL certificate issuance has been triggered.")
      })
    } catch (err: any) {
      setAlertState({
        isOpen: true,
        title: t("Error"),
        message: requestError(err, t("CNAME verification failed"))
      })
    } finally {
      setVerifyingCname(false)
    }
  }

  const openSetPasscode = (id: string) => {
    setPasscodeDomainId(id)
    setPass1('')
  }

  const closePasscodeModal = () => {
    setPasscodeDomainId(null)
    setPass1('')
    setPassSaving(false)
    setPassRemoving(false)
  }

  const savePasscode = async () => {
    if (!passcodeDomainId) return
    if (pass1.length < 4) {
      setAlertState({ isOpen: true, title: t("Invalid passcode"), message: t("Passcode must be at least 4 characters long.") })
      return
    }
    setPassSaving(true)
    try {
      const updated = await apiJson<Domain>(`/api/domains/${passcodeDomainId}/passcode`, {
        method: 'PUT',
        body: JSON.stringify({ passcode: pass1 })
      })
      setDomains(domains.map(d => d.id === updated.id ? updated : d))
      closePasscodeModal()
    } catch (err: any) {
      setPassSaving(false)
      setAlertState({ isOpen: true, title: t("Error"), message: requestError(err, t("Failed to set passcode")) })
    }
  }

  const removePasscode = async (id: string) => {
    try {
      setPassRemoving(true)
      await apiJson(`/api/domains/${id}/passcode`, { method: 'DELETE' })
      setDomains(domains.map(d => d.id === id ? { ...d, passcodeProtected: false } : d))
      closePasscodeModal()
    } catch (err: any) {
      setPassRemoving(false)
      setAlertState({ isOpen: true, title: t("Error"), message: requestError(err, t("Failed to remove passcode")) })
    }
  }

  return (
    <div className="max-w-6xl">
      <AlertModal 
        isOpen={alertState.isOpen} 
        onClose={() => setAlertState({ ...alertState, isOpen: false })}
        title={alertState.title}
        message={alertState.message}
      />

      <ConfirmModal
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleConfirmDelete}
        title={t("Delete Domain")}
        message={t("Are you sure you want to delete this domain? This action cannot be undone.")}
        confirmText={t("Delete")}
        isDangerous
      />

      {/* Set/Change Passcode Modal */}
      <Modal
        isOpen={!!passcodeDomainId}
        onClose={closePasscodeModal}
        title={domains.find(d => d.id === passcodeDomainId)?.passcodeProtected ? t('Change Domain Passcode') : t('Set Domain Passcode')}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-body mb-1">{t("Passcode")}</label>
            <input
              type="password"
              value={pass1}
              onChange={e => setPass1(e.target.value)}
              className="w-full bg-canvas border border-line rounded px-3 py-2 text-ink focus:outline-none focus:border-indigo-500"
              placeholder={t("Enter passcode")}
            />
          </div>
          <div className="flex items-center justify-between gap-3 pt-2">
            {/* Left side: Remove Passcode (only if currently protected) */}
            {domains.find(d => d.id === passcodeDomainId)?.passcodeProtected && (
              <button
                onClick={() => passcodeDomainId && removePasscode(passcodeDomainId)}
                disabled={passSaving || passRemoving}
                className="px-4 py-2 text-sm font-medium text-red-700 hover:text-ink hover:bg-red-500/10 rounded-lg transition-colors disabled:opacity-50"
              >
                {passRemoving ? t("Removing...") : t("Remove Passcode")}
              </button>
            )}

            {/* Right side: Cancel + Save */}
            <div className="ml-auto flex items-center gap-3">
              <button onClick={closePasscodeModal} className="px-4 py-2 text-sm font-medium text-body hover:text-ink hover:bg-canvas rounded-lg transition-colors">{t("Cancel")}</button>
              <button
                onClick={savePasscode}
                disabled={passSaving || passRemoving}
                className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors disabled:opacity-50"
              >
                {passSaving ? t("Saving...") : t("Save Passcode")}
              </button>
            </div>
          </div>
        </div>
      </Modal>

      {/* Custom Domain Modal */}
      <Modal
        isOpen={!!customDomainDomainId}
        onClose={() => setCustomDomainDomainId(null)}
        title={t("Custom Domain")}
      >
        <div className="space-y-4">
          <div>
            <p className="text-sm text-muted mb-4">{t("Bind your own custom domain (e.g.,") + " "}<code className="text-brand">app.mycompany.com</code>{t(") to your Port Buddy subdomain. Ensure you have a CNAME record pointing to your subdomain first.")}</p>
            <label className="block text-sm text-body mb-1">{t("Custom Domain")}</label>
            <input
              type="text"
              value={customDomainValue}
              onChange={e => setCustomDomainValue(e.target.value)}
              className="w-full bg-canvas border border-line rounded px-3 py-2 text-ink focus:outline-none focus:border-indigo-500"
              placeholder={t("e.g. app.mycompany.com")}
            />
          </div>
          <div className="flex items-center justify-between gap-3 pt-2">
            {domains.find(d => d.id === customDomainDomainId)?.customDomain && (
              <button
                onClick={handleCustomDomainRemove}
                disabled={customDomainSaving || customDomainRemoving}
                className="px-4 py-2 text-sm font-medium text-red-700 hover:text-ink hover:bg-red-500/10 rounded-lg transition-colors disabled:opacity-50"
              >
                {customDomainRemoving ? t("Removing...") : t("Remove Custom Domain")}
              </button>
            )}
            <div className="ml-auto flex items-center gap-3">
              <button
                onClick={() => setCustomDomainDomainId(null)}
                className="px-4 py-2 text-sm font-medium text-body hover:text-ink hover:bg-canvas rounded-lg transition-colors"
              >{t("Cancel")}</button>
              <button
                onClick={handleCustomDomainSave}
                disabled={customDomainSaving || customDomainRemoving}
                className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors disabled:opacity-50"
              >
                {customDomainSaving ? t("Saving...") : t("Save Custom Domain")}
              </button>
            </div>
          </div>
        </div>
      </Modal>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center justify-between mb-8">
        <div>
            <h2 className="text-2xl font-bold text-ink">{t("Domains")}</h2>
            <p className="text-muted mt-1">{t("Manage your custom domains and static subdomains.")}</p>
        </div>
        <button 
            onClick={handleAdd}
            disabled={creating}
            className="inline-flex flex-wrap items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
            {creating ? (
                <div className="w-5 h-5 border-2 border-line border-t-white rounded-full animate-spin" />
            ) : (
                <PlusIcon className="w-5 h-5" />
            )}{t("Add Domain")}</button>
      </div>

      {loading ? (
          <div className="grid gap-4">
              {[1, 2].map(i => (
                  <div key={i} className="bg-white border border-line rounded-xl p-6 h-24 animate-pulse"></div>
              ))}
          </div>
      ) : error ? (
          <div className="bg-red-500/10 border border-red-500/20 text-red-700 p-4 rounded-lg mb-6">
              {error}
          </div>
      ) : domains.length === 0 ? (
          <div className="bg-white border border-line rounded-xl p-12 text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-canvas text-quiet mb-6">
                  <GlobeAltIcon className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-ink mb-3">{t("No domains yet")}</h3>
              <p className="text-muted max-w-md mx-auto mb-8">{t("Create your first static subdomain to get started.")}</p>
              <button 
                onClick={handleAdd}
                disabled={creating}
                className="inline-flex flex-wrap items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
              >
                <PlusIcon className="w-5 h-5" />{t("Add Domain")}</button>
          </div>
      ) : (
          <div className="grid gap-4">
              {domains.map(domain => (
                  <div key={domain.id} className="bg-white border border-line rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 group hover:border-indigo-500/30 transition-all">
                      <div className="flex min-w-0 items-center gap-3">
                          <div className="p-3 rounded-lg bg-indigo-500/10 text-brand">
                              <GlobeAltIcon className="w-6 h-6" />
                          </div>
                          <div>
                              {editingId === domain.id ? (
                                  <div className="flex flex-wrap items-center gap-2">
                                      <input
                                          type="text"
                                          value={editValue}
                                          onChange={(e) => setEditValue(e.target.value)}
                                          className="w-full sm:w-auto bg-canvas border border-line rounded px-2 py-1 text-ink focus:outline-none focus:border-indigo-500"
                                          autoFocus
                                      />
                                      <span className="text-quiet">.{domain.domain}</span>
                                  </div>
                              ) : (
                                  <div className="text-lg font-medium text-ink">
                                      {domain.subdomain}.{domain.domain}
                                  </div>
                              )}
                              <div className="text-sm text-quiet mt-1">{t("Created on") + " "}{new Date(domain.createdAt).toLocaleDateString(language === 'ru' ? 'ru-RU' : 'en-US')}
                              </div>
                              {domain.customDomain && (
                                <div className="mt-3 flex flex-col gap-2">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-xs font-semibold uppercase tracking-wider text-quiet">{t("Custom Domain:")}</span>
                                    <span className="text-sm text-brand font-mono">{domain.customDomain}</span>
                                    {domain.cnameVerified ? (
                                      domain.sslActive ? (
                                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-400/10 text-green-700" title={t("CNAME is verified and SSL certificate is active.")}>
                                          <CheckIcon className="w-3 h-3 mr-1" />{t("Verified & SSL Active")}</span>
                                      ) : (
                                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-400/10 text-green-700" title={t("CNAME is verified. SSL certificate is being provisioned.")}>
                                          <CheckIcon className="w-3 h-3 mr-1" />{t("Verified. SSL Provisioning...")}</span>
                                      )
                                    ) : (
                                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-400/10 text-yellow-700">{t("Pending Verification")}</span>
                                    )}
                                  </div>
                                  {!domain.cnameVerified && (
                                    <button
                                      onClick={() => handleVerifyCname(domain.id)}
                                      disabled={verifyingCname}
                                      className="text-xs text-brand hover:text-brand flex items-center gap-1 transition-colors disabled:opacity-50"
                                    >
                                      {verifyingCname ? (
                                        <div className="w-3 h-3 border border-indigo-400/30 border-t-indigo-400 rounded-full animate-spin" />
                                      ) : (
                                        <CheckIcon className="w-3 h-3" />
                                      )}{t("Verify CNAME & Issue SSL")}</button>
                                  )}
                                </div>
                              )}
                          </div>
                      </div>
                      
                      <div className="flex flex-wrap items-center gap-2">
                          {editingId === domain.id ? (
                              <>
                                  <button
                                      onClick={() => handleEditSave(domain.id)}
                                      className="p-2 text-green-700 hover:bg-green-400/10 rounded-lg transition-colors"
                                      title={t("Save")}
                                  >
                                      <CheckIcon className="w-5 h-5" />
                                  </button>
                                  <button
                                      onClick={handleEditCancel}
                                      className="p-2 text-muted hover:bg-slate-100 rounded-lg transition-colors"
                                      title={t("Cancel")}
                                  >
                                      <XMarkIcon className="w-5 h-5" />
                                  </button>
                              </>
                          ) : (
                              <>
                                  <button
                                    onClick={() => handleCustomDomainClick(domain)}
                                    className="p-2 text-muted hover:text-brand hover:bg-indigo-400/10 rounded-lg transition-colors"
                                    title={t("Custom Domain")}
                                  >
                                    <GlobeAltIcon className="w-5 h-5" />
                                  </button>
                                  <button
                                      onClick={() => handleEditStart(domain)}
                                      className="p-2 text-muted hover:text-brand hover:bg-indigo-400/10 rounded-lg transition-colors"
                                      title={t("Edit Subdomain")}
                                  >
                                      <PencilIcon className="w-5 h-5" />
                                  </button>
                                  {/* Passcode control icon */}
                                  <button
                                    onClick={() => openSetPasscode(domain.id)}
                                    className={`p-2 rounded-lg transition-colors ${domain.passcodeProtected
                                      ? 'text-green-700 hover:bg-green-400/10'
                                      : 'text-muted hover:text-brand hover:bg-indigo-400/10'}`}
                                    title={domain.passcodeProtected ? t("Change passcode") : t("Set passcode")}
                                    aria-label={domain.passcodeProtected ? t("Change passcode") : t("Set passcode")}
                                  >
                                    {domain.passcodeProtected ? (
                                      <LockClosedIcon className="w-5 h-5" />
                                    ) : (
                                      <LockOpenIcon className="w-5 h-5" />
                                    )}
                                  </button>
                                  <button
                                      onClick={() => handleDeleteClick(domain.id)}
                                      className="p-2 text-muted hover:text-red-700 hover:bg-red-400/10 rounded-lg transition-colors"
                                      title={t("Delete")}
                                  >
                                      <TrashIcon className="w-5 h-5" />
                                  </button>
                              </>
                          )}
                      </div>
                  </div>
              ))}
          </div>
      )}
    </div>
  )
}
