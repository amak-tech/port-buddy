import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

export default function ProtectedRoute({ children, role }: { children: React.ReactNode, role?: string }) {
    const { user, loading } = useAuth()
    const location = useLocation()

    if (loading) {
        return (
            <div className="min-h-screen flex bg-canvas">
                {/* Sidebar shell */}
                <aside className="hidden lg:block fixed top-0 left-0 h-screen w-64 border-r border-line bg-white">
                    <div className="h-full flex flex-col">
                        <div className="border-b border-line px-6 py-5">
                            <div className="brand-logo">
                                <img width="38" height="38" src="/favicon.svg" alt="" />Port Buddy
                            </div>
                        </div>
                    </div>
                </aside>
                {/* Main shell */}
                <section className="flex-1 lg:ml-64 bg-canvas flex flex-col">
                    <div className="h-16 border-b border-line"></div>
                    <div className="p-8 flex-1">
                        <div className="max-w-4xl h-64 bg-white rounded-2xl animate-pulse"></div>
                    </div>
                </section>
            </div>
        )
    }
    if (!user) {
        return <Navigate to="/login" replace state={{ from: location }} />
    }
    if (role && !user.roles?.includes(role)) {
        return <Navigate to="/app" replace />
    }
    return <>{children}</>
}
