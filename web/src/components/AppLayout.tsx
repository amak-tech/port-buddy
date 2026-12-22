import './workspace.css'
import LanguagePicker from './LanguagePicker'
import { t } from '../i18n'
import Link from './SiteLink'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { ComponentType, SVGProps, useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { PageHeaderProvider, usePageHeader } from './PageHeader'
import { apiJson } from '../lib/api'
import {
  AcademicCapIcon,
  ArrowLeftIcon,
  ChartBarIcon,
  BuildingOfficeIcon,
  BanknotesIcon,
  ArrowsRightLeftIcon,
  ChevronUpDownIcon,
  Cog8ToothIcon,
  GlobeAltIcon,
  LinkIcon,
  LockClosedIcon,
  WalletIcon,
  UserGroupIcon,
  PowerIcon,
  ShieldCheckIcon,
  XMarkIcon,
  Bars3Icon,
} from '@heroicons/react/24/outline'

type UserAccount = {
  accountId: string
  accountName: string
  plan: string
  roles: string[]
  lastUsedAt: string
}

export default function AppLayout() {
  const { user, logout, switchAccount } = useAuth()
  const { pathname } = useLocation()
  const admin = user?.roles?.includes('ADMIN') && pathname.startsWith('/app/admin')
  const [accounts, setAccounts] = useState<UserAccount[]>([])
  const [showAccountSwitcher, setShowAccountSwitcher] = useState(false)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  useEffect(() => {
    setIsSidebarOpen(false)
    setShowAccountSwitcher(false)
  }, [pathname])

  useEffect(() => {
    if (!isSidebarOpen) return
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsSidebarOpen(false)
    }
    const desktop = window.matchMedia('(min-width: 1024px)')
    const closeOnDesktop = () => { if (desktop.matches) setIsSidebarOpen(false) }
    desktop.addEventListener('change', closeOnDesktop)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', close)
    return () => {
      desktop.removeEventListener('change', closeOnDesktop)
      document.body.style.overflow = previous
      document.removeEventListener('keydown', close)
    }
  }, [isSidebarOpen])

  useEffect(() => {
    if (user) {
      void apiJson<UserAccount[]>('/api/users/me/accounts').then(setAccounts)
    }
  }, [user])

  const otherAccounts = accounts.filter(a => a.accountId !== user?.accountId)

  return (
    <div className="workspace min-h-screen w-full flex bg-white">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-ink/30 backdrop-blur-sm lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside id="workspace-navigation" className={`workspace-sidebar fixed top-0 left-0 w-64 border-r border-line panel z-[60] ${
        isSidebarOpen ? 'block' : 'hidden lg:block'
      }`}>
        <div className="h-full flex flex-col">
          {/* Top app title (fixed at top) */}
          <div className="sticky top-0 z-10 border-b border-line px-6 py-6 flex items-center justify-between">
            <Link to="/" className="brand-logo">
              <img width="38" height="38" src="/favicon.svg" alt="" />Port Buddy
            </Link>
            <button 
              aria-label={t("Close navigation")}
              className="lg:hidden p-2 -mr-2 text-muted hover:text-ink"
              onClick={() => setIsSidebarOpen(false)}
            >
              <XMarkIcon className="h-6 w-6" />
            </button>
          </div>

          {admin ? (
            <nav className="flex-1 overflow-y-auto p-4 space-y-1" aria-label={t("Admin Panel")}
              onClick={e => { if ((e.target as Element).closest('a')) setIsSidebarOpen(false) }}>
              <p className="px-3 py-3 text-xs font-bold uppercase tracking-wider text-quiet">{t("Admin Panel")}</p>
              <SideLink to="/app/admin" end label={t("Overview")} Icon={ChartBarIcon} />
              <SideLink to="/app/admin/accounts" label={t("Accounts")} Icon={BuildingOfficeIcon} />
              <SideLink to="/app/admin/users" label={t("Users")} Icon={UserGroupIcon} />
              <SideLink to="/app/admin/tunnels" label={t("Active Tunnels")} Icon={ArrowsRightLeftIcon} />
              <SideLink to="/app/admin/payments" label={t("Payments")} Icon={BanknotesIcon} />
              <div className="pt-4 border-t border-line">
                <SideLink to="/app" end label={t("Back to dashboard")} Icon={ArrowLeftIcon} />
              </div>
            </nav>
          ) : <>
            {/* Account Switcher */}
            <div className="px-4 py-4 border-b border-line relative">
              <button
                disabled={otherAccounts.length === 0}
                onClick={() => setShowAccountSwitcher(!showAccountSwitcher)}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl panel text-ink transition-all border border-line ${
                  otherAccounts.length > 0 ? 'hover:bg-canvas cursor-pointer' : 'cursor-default'
                }`}
              >
                <div className="flex flex-col items-start min-w-0">
                  <span className="text-[10px] font-bold text-quiet uppercase tracking-widest">{t("Account")}</span>
                  <span className="text-sm font-bold truncate w-full text-left">
                    {user?.accountName || t("Select Account")}
                  </span>
                </div>
                {otherAccounts.length > 0 && <ChevronUpDownIcon className="h-5 w-5 text-muted shrink-0" />}
              </button>

              {showAccountSwitcher && (
                <div className="absolute top-full left-4 right-4 mt-1 z-50 bg-canvas border border-line rounded-lg shadow-panel max-h-[35dvh] overflow-y-auto py-1">
                  {otherAccounts.map(account => (
                    <button
                      key={account.accountId}
                      onClick={() => {
                        void switchAccount(account.accountId)
                        setShowAccountSwitcher(false)
                        setIsSidebarOpen(false)
                      }}
                      className="w-full text-left px-3 py-2 text-sm text-body hover:bg-slate-100 hover:text-ink transition-colors"
                    >
                      {account.accountName}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Nav list (scrollable middle) */}
            <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-1">
              <SideLink to="/app" end label={t("Tunnels")} Icon={ArrowsRightLeftIcon} onClick={() => setIsSidebarOpen(false)} />
              <SideLink to="/app/tokens" label={t("Access Tokens")} Icon={LockClosedIcon} onClick={() => setIsSidebarOpen(false)} />
              <SideLink to="/app/domains" label={t("Domains")} Icon={GlobeAltIcon} onClick={() => setIsSidebarOpen(false)} />
              <SideLink to="/app/ports" label={t("Port Reservations")} Icon={LinkIcon} onClick={() => setIsSidebarOpen(false)} />
              <SideLink to="/app/team" label={t("Team")} Icon={UserGroupIcon} onClick={() => setIsSidebarOpen(false)} />
              {(user?.roles?.includes('ACCOUNT_ADMIN')) && (
                <SideLink to="/app/billing" label={t("Billing")} Icon={WalletIcon} onClick={() => setIsSidebarOpen(false)} />
              )}
              {user?.roles?.includes('ACCOUNT_ADMIN') && (
                <SideLink to="/app/settings" label={t("Settings")} Icon={Cog8ToothIcon} onClick={() => setIsSidebarOpen(false)} />
              )}
              {user?.roles?.includes('ADMIN') && (
                <SideLink to="/app/admin" label={t("Admin Panel")} Icon={ShieldCheckIcon} onClick={() => setIsSidebarOpen(false)} />
              )}
            </nav>
          </>}

          {/* Bottom block (fixed at bottom) */}
          <div className="sticky bottom-0 z-10 border-t border-line bg-white px-6 py-6">
            <div className="flex items-center justify-between gap-3 mb-6">
              <Link to="/docs" className="text-muted hover:text-ink text-sm inline-flex items-center gap-2 transition-colors">
                <AcademicCapIcon className="h-5 w-5" aria-hidden="true" />
                <span className="font-bold uppercase tracking-widest text-[10px]">{t("Documentation")}</span>
              </Link>
            </div>
            <div className="flex items-center justify-between gap-3">
              <Link to="/app/profile" className="flex items-center gap-3 min-w-0 hover:opacity-80 transition-opacity" onClick={() => setIsSidebarOpen(false)}>
                {user?.avatarUrl ? (
                  <img src={user.avatarUrl} alt={t("avatar")} className="shrink-0 w-10 h-10 rounded-xl border border-line" />
                ) : (
                  <div className="shrink-0 w-10 h-10 rounded-xl bg-gradient-to-br from-jb-blue to-jb-purple flex items-center justify-center text-white text-sm font-bold shadow-panel shadow-jb-blue/20">
                    {user?.name?.[0] || user?.email?.[0] || '?'}
                  </div>
                )}
                <div className="truncate">
                  <div className="text-sm font-bold text-ink truncate">{user?.name || user?.email || t("Unknown user")}</div>
                  <div className="text-quiet text-[10px] font-mono truncate">{user?.email}</div>
                </div>
              </Link>
              <button
                type="button"
                aria-label={t("Logout")}
                title={t("Logout")}
                onClick={() => void logout()}
                className="p-2.5 rounded-xl text-muted hover:text-ink hover:bg-canvas transition-all"
              >
                <PowerIcon className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <section className="flex-1 w-full min-w-0 flex flex-col min-h-0 lg:ml-64 bg-canvas">
        <PageHeaderProvider>
          {/* Page Header (sticky at top) */}
          <div className="sticky top-0 z-10 border-b border-line bg-white px-4 lg:px-10 py-3 lg:py-5 flex items-center gap-2 sm:gap-4">
            <button
              className="lg:hidden p-2 -ml-2 text-muted hover:text-ink transition-colors"
              onClick={() => setIsSidebarOpen(true)}
              aria-controls="workspace-navigation" aria-expanded={isSidebarOpen}
              aria-label={t("Open sidebar")}
            >
              <Bars3Icon className="h-6 w-6" />
            </button>
            <div className="min-w-0">
              {admin && <Link to="/app/admin" className="text-xs font-semibold">{t("Admin Panel")}</Link>}
              <HeaderTitle />
            </div>
            <div className="ml-auto shrink-0"><LanguagePicker /></div>
          </div>
          {/* Page body */}
          <div className="workspace-body px-4 sm:px-6 lg:px-10 py-5 sm:py-8 flex-1">
            {user?.blocked && (
              <div className="mb-8 rounded-xl bg-red-500/10 border border-red-500/20 p-6 flex items-start gap-4">
                <div className="p-3 rounded-lg bg-red-500/10 text-red-700">
                   <LockClosedIcon className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-red-700">{t("Account Blocked")}</h3>
                  <p className="mt-1 text-body">{t("Your account is currently blocked. Access to services is restricted. Please contact support for assistance.")}</p>
                </div>
              </div>
            )}
            <Outlet />
          </div>
        </PageHeaderProvider>
      </section>
    </div>
  )
}

type IconType = ComponentType<SVGProps<SVGSVGElement>>

function SideLink({ to, label, end = false, Icon, onClick }: { to: string, label: string, end?: boolean, Icon?: IconType, onClick?: () => void }) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onClick}
      className={({ isActive }) => 
        `flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 ${
          isActive 
            ? 'bg-indigo-50 text-brand font-semibold'
            : 'text-muted hover:text-ink hover:bg-canvas'
        }`
      }
    >
      {Icon ? <Icon className="h-5 w-5" aria-hidden="true" /> : null}
      <span className="text-sm tracking-tight">{label}</span>
    </NavLink>
  )
}

function HeaderTitle() {
  const { title } = usePageHeader()
  return (
    <h1 className="text-base sm:text-xl font-bold text-ink leading-tight tracking-tight">{title}</h1>
  )
}
