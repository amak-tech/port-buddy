/*
 * Copyright (c) 2025 AMAK Inc. All rights reserved.
 */

import { requestError, t, language } from '../../i18n'
import { useEffect, useRef, useState } from 'react'
import { usePageTitle } from '../../components/PageHeader'
import { GlobeAltIcon, MapPinIcon, PlusIcon, TrashIcon, PencilIcon } from '@heroicons/react/24/outline'
import { apiJson } from '../../lib/api'
import { AlertModal, ConfirmModal, Modal } from '../../components/Modal'

interface PortReservation {
  id: string
  publicHost: string
  region: string | null
  publicPort: number
  name: string | null
  createdAt: string
  updatedAt: string
}

interface ProxyHost {
  host: string
  region: string | null
  portMin: number
  portMax: number
}

interface PortAvailability {
  available: boolean
  reason: string | null
}

export default function Ports() {
  usePageTitle(t("Port Reservations"))

  const [items, setItems] = useState<PortReservation[]>([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)

  const [editing, setEditing] = useState<PortReservation | null>(null)

  // Dialogs
  const [alertState, setAlertState] = useState<{ isOpen: boolean, title: string, message: string }>({
    isOpen: false, title: '', message: ''
  })
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const load = async () => {
    try {
      const data = await apiJson<PortReservation[]>('/api/ports')
      setItems(data)
    } catch (e) {
      setAlertState({ isOpen: true, title: t("Error"), message: t("Failed to load port reservations") })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const addReservation = async () => {
    setCreating(true)
    try {
      const created = await apiJson<PortReservation>('/api/ports', { method: 'POST' })
      setItems([...items, created])
    } catch (e: any) {
      setAlertState({ isOpen: true, title: t("Error"), message: requestError(e, t("Failed to create reservation")) })
    } finally {
      setCreating(false)
    }
  }

  const confirmDelete = async () => {
    if (!deleteId) return
    try {
      await apiJson(`/api/ports/${deleteId}`, { method: 'DELETE' })
      setItems(items.filter(i => i.id !== deleteId))
      setDeleteId(null)
    } catch (e: any) {
      const msg = (e.status === 409)
        ? t("Cannot delete this reservation because there are active TCP tunnels using it. Close them first and try again.")
        : (requestError(e, t("Failed to delete reservation")))
      setAlertState({ isOpen: true, title: t("Delete failed"), message: msg })
    }
  }

  return (
    <div>
      <AlertModal isOpen={alertState.isOpen} title={alertState.title} message={alertState.message} onClose={() => setAlertState({ ...alertState, isOpen: false })} />
      <ConfirmModal isOpen={!!deleteId} title={t("Delete Port Reservation")} message={t("Are you sure you want to delete this reservation?")} onClose={() => setDeleteId(null)} onConfirm={() => void confirmDelete()} />

      <EditReservationModal
        reservation={editing}
        onClose={() => setEditing(null)}
        onSaved={(updated) => {
          setItems(items.map(i => i.id === updated.id ? updated : i))
          setEditing(null)
        }}
      />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-ink">{t("Port Reservations")}</h2>
          <p className="text-muted mt-1">{t("Reserve public TCP ports on available proxy hosts.")}</p>
        </div>
        <button
          onClick={() => void addReservation()}
          disabled={creating || loading}
          className="inline-flex flex-wrap items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white transition-all shadow-panel disabled:opacity-60"
        >
          <PlusIcon className="h-5 w-5" />{" " + t("Add Reservation")}</button>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map(i => (
            <div key={i} className="bg-white border border-line rounded-xl p-6 h-20 animate-pulse"></div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="border border-line rounded-xl p-10 text-center bg-white">
          <div className="mx-auto w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center mb-4">
            <GlobeAltIcon className="h-6 w-6 text-brand" />
          </div>
          <h3 className="text-xl font-bold text-ink mb-1">{t("No reservations yet")}</h3>
          <p className="text-muted mb-6">{t("Create your first TCP port reservation to get started.")}</p>
          <button onClick={() => void addReservation()} className="inline-flex flex-wrap items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white transition-all shadow-panel">
            <PlusIcon className="h-5 w-5" />{" " + t("Add Reservation")}</button>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map(item => (
            <div key={item.id} className="bg-white border border-line rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex min-w-0 items-center gap-3">
                <div className="shrink-0 w-10 h-10 rounded-lg bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center">
                  <GlobeAltIcon className="h-5 w-5 text-brand" />
                </div>
                <div>
                  <div className="text-ink font-medium">
                    {item.name ? <span className="mr-2">{item.name}</span> : null}
                    <span className={item.name ? "text-muted text-sm font-normal" : ""}>
                      {item.publicHost}:{item.publicPort}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 mt-1">
                    <span className="inline-flex items-center gap-1 text-xs text-body bg-canvas border border-line rounded-full px-2 py-0.5">
                      <MapPinIcon className="h-3.5 w-3.5 text-brand" />
                      {item.region || t("Region unknown")}
                    </span>
                    <span className="text-quiet text-sm">{t("Created on") + " "}{new Date(item.createdAt).toLocaleDateString(language === 'ru' ? 'ru-RU' : 'en-US')}</span>
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button onClick={() => setEditing(item)} className="inline-flex flex-wrap items-center gap-2 px-3 py-2 rounded-lg bg-canvas hover:bg-slate-100 text-ink">
                  <PencilIcon className="h-5 w-5" />{" " + t("Edit")}</button>
                <button onClick={() => setDeleteId(item.id)} className="inline-flex flex-wrap items-center gap-2 px-3 py-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-700 border border-red-500/30">
                  <TrashIcon className="h-5 w-5" />{" " + t("Delete")}</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

interface EditReservationModalProps {
  reservation: PortReservation | null
  onClose: () => void
  onSaved: (updated: PortReservation) => void
}

function proxyLabel(proxy: ProxyHost): string {
  return proxy.region ? `${proxy.region} — ${proxy.host}` : proxy.host
}

function EditReservationModal({ reservation, onClose, onSaved }: EditReservationModalProps) {
  const [proxies, setProxies] = useState<ProxyHost[]>([])
  const [loadingProxies, setLoadingProxies] = useState(false)
  const [host, setHost] = useState('')
  const [port, setPort] = useState('')
  const [name, setName] = useState('')
  const [availability, setAvailability] = useState<PortAvailability | null>(null)
  const [checking, setChecking] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [suggestingPort, setSuggestingPort] = useState(false)
  const hostRequest = useRef(0)

  const selected = proxies.find(p => p.host === host) || null

  // Load the proxy list (host + region + its own port range) whenever the dialog opens
  useEffect(() => {
    if (!reservation) return
    setHost(reservation.publicHost)
    setPort(String(reservation.publicPort))
    setName(reservation.name || '')
    setAvailability(null)
    setError('')
    // Discard any port suggestion still in flight from a previous edit
    hostRequest.current++
    setSuggestingPort(false)
    setLoadingProxies(true)
    let cancelled = false
    ;(async () => {
      try {
        const list = await apiJson<ProxyHost[]>('/api/ports/hosts')
        if (cancelled) return
        // The proxy currently holding the reservation may be offline — keep it selectable
        if (!list.some(p => p.host === reservation.publicHost)) {
          const range = await apiJson<{ min: number, max: number }>(
            `/api/ports/hosts/${encodeURIComponent(reservation.publicHost)}/range`)
          if (cancelled) return
          list.unshift({
            host: reservation.publicHost,
            region: reservation.region,
            portMin: range.min,
            portMax: range.max,
          })
        }
        setProxies(list)
      } catch (e: any) {
        if (!cancelled) setError(requestError(e, t("Failed to load proxy hosts")))
      } finally {
        if (!cancelled) setLoadingProxies(false)
      }
    })()
    return () => { cancelled = true }
  }, [reservation])

  // Switching proxy proposes the lowest port still free there — the current one may be taken or out of range
  const selectHost = async (next: string) => {
    if (!reservation || next === host) return
    setHost(next)
    setError('')
    const request = ++hostRequest.current
    if (next === reservation.publicHost) {
      setPort(String(reservation.publicPort))
      return
    }
    setSuggestingPort(true)
    try {
      const res = await apiJson<{ port: number | null }>(
        `/api/ports/hosts/${encodeURIComponent(next)}/next-free-port`)
      if (request !== hostRequest.current) return
      if (res.port === null) {
        setPort('')
        setError(t("No free ports left on {0}. Please pick another proxy.", next))
      } else {
        setPort(String(res.port))
      }
    } catch (e: any) {
      if (request === hostRequest.current) setError(requestError(e, t("Failed to find a free port on this proxy")))
    } finally {
      if (request === hostRequest.current) setSuggestingPort(false)
    }
  }

  // Re-check availability whenever the selected proxy or the port changes
  useEffect(() => {
    if (!reservation || !selected) return
    const parsed = Number(port)
    if (!port.trim()) {
      setAvailability(null)
      setChecking(false)
      return
    }
    if (!Number.isInteger(parsed)) {
      setAvailability({ available: false, reason: t("Enter a whole port number.") })
      setChecking(false)
      return
    }
    if (parsed < selected.portMin || parsed > selected.portMax) {
      setAvailability({
        available: false,
        reason: t("Port must be between {0} and {1} on {2}.", selected.portMin, selected.portMax, selected.host),
      })
      setChecking(false)
      return
    }
    if (parsed === reservation.publicPort && selected.host === reservation.publicHost) {
      setAvailability({ available: true, reason: null })
      setChecking(false)
      return
    }

    setChecking(true)
    let cancelled = false
    const timer = setTimeout(() => {
      apiJson<PortAvailability>(
        `/api/ports/hosts/${encodeURIComponent(selected.host)}/availability`
        + `?port=${parsed}&excludeId=${encodeURIComponent(reservation.id)}`)
        .then(res => { if (!cancelled) setAvailability(res) })
        .catch(() => { if (!cancelled) setAvailability(null) })
        .finally(() => { if (!cancelled) setChecking(false) })
    }, 400)
    return () => { cancelled = true; clearTimeout(timer) }
  }, [reservation, selected, port])

  const save = async () => {
    if (!reservation) return
    setSaving(true)
    setError('')
    try {
      // A blank name clears it server-side; trimming keeps stray whitespace out of names
      const body: any = { publicPort: Number(port), name: name.trim() }
      // Only send the host when it actually changed, so an offline proxy is not rejected as unknown
      if (host !== reservation.publicHost) body.publicHost = host
      const updated = await apiJson<PortReservation>(`/api/ports/${reservation.id}`, {
        method: 'PUT',
        body: JSON.stringify(body),
      })
      onSaved(updated)
    } catch (e: any) {
      let msg = requestError(e, t("Failed to update reservation"))
      if (e.status === 400 && msg.includes('already exists')) {
        msg = t("This name is already taken. Please choose a different name.")
      }
      setError(msg)
    } finally {
      setSaving(false)
    }
  }

  const portInvalid = availability !== null && !availability.available
  const canSave = !!reservation && !!selected && !saving && !checking && !suggestingPort
    && !portInvalid && !!port.trim()

  return (
    <Modal isOpen={!!reservation} onClose={onClose} title={t("Edit Port Reservation")}>
      <div className="space-y-4">
        <div>
          <label className="block text-sm text-body mb-1">{t("Name")}</label>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            className="w-full bg-canvas border border-line rounded px-3 py-2 text-ink focus:outline-none focus:border-indigo-500"
            placeholder={t("Reservation name (optional)")}
          />
          <p className="text-xs text-quiet mt-1">{t("Use it instead of the port:") + " "}<code className="text-brand">portbuddy tcp 5432 --port-reservation {name || 'my-db'}</code></p>
        </div>

        <div>
          <label className="block text-sm text-body mb-1">{t("Proxy region")}</label>
          <select
            value={host}
            onChange={e => void selectHost(e.target.value)}
            disabled={loadingProxies || proxies.length <= 1}
            className="w-full bg-canvas border border-line rounded px-3 py-2 text-ink focus:outline-none focus:border-indigo-500 disabled:opacity-70"
          >
            {loadingProxies && <option value={host}>{t("Loading…")}</option>}
            {proxies.map(p => <option key={p.host} value={p.host}>{proxyLabel(p)}</option>)}
          </select>
          {selected && (
            <p className="flex items-center gap-1 text-xs text-muted mt-1">
              <MapPinIcon className="h-3.5 w-3.5 text-brand" />
              {selected.region || t("Region unknown")} · {selected.host}
            </p>
          )}
          {proxies.length === 1 && !loadingProxies && (
            <p className="text-xs text-quiet mt-1">{t("Only one proxy is available right now.")}</p>
          )}
        </div>

        <div>
          <label className="block text-sm text-body mb-1">{t("Public port")}</label>
          <input
            type="number"
            inputMode="numeric"
            value={port}
            min={selected?.portMin}
            max={selected?.portMax}
            disabled={suggestingPort}
            onChange={e => setPort(e.target.value)}
            className={`w-full bg-canvas border rounded px-3 py-2 text-ink focus:outline-none ${
              portInvalid ? 'border-red-500/70 focus:border-red-500' : 'border-line focus:border-indigo-500'
            }`}
            placeholder={selected ? String(selected.portMin) : ''}
          />
          <div className="mt-1 min-h-[1.25rem] text-xs">
            {suggestingPort ? (
              <span className="text-quiet">{t("Finding a free port on") + " "}{host}…</span>
            ) : checking ? (
              <span className="text-quiet">{t("Checking availability…")}</span>
            ) : portInvalid ? (
              <span className="text-red-700">{availability?.reason}</span>
            ) : availability?.available ? (
              <span className="text-emerald-700">{t("Port") + " "}{port}{" " + t("is available on") + " "}{selected?.host}.</span>
            ) : selected ? (
              <span className="text-quiet">{t("Allowed range on") + " "}{selected.host}: {selected.portMin} – {selected.portMax}</span>
            ) : null}
          </div>
        </div>

        {error && <div className="text-sm text-red-700 bg-red-500/10 border border-red-500/30 rounded px-3 py-2">{error}</div>}

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-body hover:text-ink hover:bg-canvas rounded-lg transition-colors"
          >{t("Cancel")}</button>
          <button
            onClick={() => void save()}
            disabled={!canSave}
            className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors disabled:opacity-50"
          >
            {saving ? t("Saving...") : t("Save Changes")}
          </button>
        </div>
      </div>
    </Modal>
  )
}
