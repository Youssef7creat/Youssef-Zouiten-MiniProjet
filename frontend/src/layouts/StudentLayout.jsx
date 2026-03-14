import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import {
    HomeIcon, BookOpenIcon, CalendarIcon, ChartBarIcon,
    DocumentTextIcon, UserCircleIcon, ArrowRightOnRectangleIcon,
    Bars3Icon, XMarkIcon, AcademicCapIcon
} from '@heroicons/react/24/outline'
import { useState } from 'react'

const navItems = [
    { to: '/dashboard',          label: 'Tableau de bord',    icon: HomeIcon },
    { to: '/profile',            label: 'Mon profil',         icon: UserCircleIcon },
    { to: '/student/modules',    label: 'Mes modules',        icon: BookOpenIcon },
    { to: '/student/schedule',   label: 'Mon emploi du temps', icon: CalendarIcon },
    { to: '/student/grades',     label: 'Mes notes',          icon: ChartBarIcon },
    { to: '/student/documents',  label: 'Mes documents',      icon: DocumentTextIcon },
]

function Sidebar({ open, onClose }) {
    const { user, profile, logout } = useAuth()
    const navigate = useNavigate()

    const handleLogout = async () => {
        await logout()
        navigate('/login')
    }

    const dept   = profile?.academic_year?.academic_level?.branch?.department?.name
    const branch = profile?.academic_year?.academic_level?.branch?.name
    const level  = profile?.academic_year?.academic_level?.name
    const year   = profile?.academic_year?.name

    return (
        <>
            {open && (
                <div
                    className="fixed inset-0 bg-navy-950/60 backdrop-blur-sm z-20 lg:hidden"
                    onClick={onClose}
                />
            )}

            <aside className={`
                fixed top-0 left-0 h-full w-64 flex flex-col z-30
                transition-transform duration-300 ease-in-out
                bg-navy-900 text-white
                ${open ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 lg:static lg:z-auto
            `}>
                {/* ── Brand ── */}
                <div className="flex items-center gap-3 px-5 py-5 border-b border-navy-800">
                    <div className="w-9 h-9 bg-emerald-500/20 rounded-lg flex items-center justify-center shrink-0 ring-1 ring-emerald-400/30">
                        <AcademicCapIcon className="w-5 h-5 text-emerald-300" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="font-bold text-sm text-white leading-tight truncate">Espace Étudiant</div>
                        <div className="text-navy-400 text-xs mt-0.5">GestAcadémique</div>
                    </div>
                    <button
                        className="lg:hidden p-1 rounded hover:bg-navy-800 transition-colors"
                        onClick={onClose}
                    >
                        <XMarkIcon className="w-5 h-5 text-navy-400" />
                    </button>
                </div>

                {/* ── Academic context ── */}
                {(dept || year) && (
                    <div className="mx-3 mt-3 px-3 py-2.5 bg-white/5 rounded-lg border border-white/10">
                        <p className="text-[10px] font-semibold text-navy-400 uppercase tracking-wider mb-1.5">Mon cursus</p>
                        {dept   && <p className="text-xs text-white/80 font-medium truncate">{dept}</p>}
                        {branch && <p className="text-xs text-navy-300 truncate mt-0.5">{branch}</p>}
                        <div className="flex items-center flex-wrap gap-1.5 mt-1.5">
                            {level && <span className="text-[10px] bg-emerald-600/30 text-emerald-300 font-medium px-2 py-0.5 rounded-full border border-emerald-500/20">{level}</span>}
                            {year  && <span className="text-[10px] bg-white/10 text-navy-200 font-medium px-2 py-0.5 rounded-full">{year}</span>}
                        </div>
                    </div>
                )}

                {/* ── Navigation ── */}
                <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
                    <p className="px-3 mb-2 text-[10px] font-semibold text-navy-500 uppercase tracking-widest">
                        Navigation
                    </p>
                    {navItems.map(({ to, label, icon: Icon }) => (
                        <NavLink
                            key={to}
                            to={to}
                            end={to === '/dashboard'}
                            onClick={onClose}
                            className={({ isActive }) =>
                                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group
                                ${isActive
                                    ? 'bg-white/10 text-white border-l-2 border-emerald-400 pl-[10px]'
                                    : 'text-navy-300 hover:bg-white/5 hover:text-white border-l-2 border-transparent pl-[10px]'
                                }`
                            }
                        >
                            <Icon className="w-5 h-5 shrink-0 opacity-80 group-hover:opacity-100" />
                            {label}
                        </NavLink>
                    ))}
                </nav>

                {/* ── User footer ── */}
                <div className="px-3 pb-4 pt-3 border-t border-navy-800 space-y-1">
                    <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg">
                        <div className="w-8 h-8 rounded-full bg-emerald-500/20 ring-1 ring-emerald-400/30 flex items-center justify-center text-sm font-bold text-emerald-300 shrink-0">
                            {user?.name?.[0]?.toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium text-white truncate">{user?.name}</div>
                            <div className="text-[10px] text-emerald-400 font-medium">{profile?.matricule || 'Étudiant'}</div>
                        </div>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-2.5 w-full px-3 py-2 rounded-lg text-navy-400 hover:text-red-400 hover:bg-white/5 text-sm transition-colors"
                    >
                        <ArrowRightOnRectangleIcon className="w-5 h-5" />
                        Déconnexion
                    </button>
                </div>
            </aside>
        </>
    )
}

export default function StudentLayout() {
    const [sidebarOpen, setSidebarOpen] = useState(false)

    return (
        <div className="flex h-screen overflow-hidden bg-academic-50">
            <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

            <div className="flex-1 flex flex-col overflow-hidden min-w-0">
                {/* Mobile topbar */}
                <header className="lg:hidden bg-white border-b border-academic-200 px-4 py-3 flex items-center gap-3 shrink-0 shadow-sm">
                    <button
                        onClick={() => setSidebarOpen(true)}
                        className="p-1.5 rounded-lg hover:bg-academic-100 transition-colors"
                    >
                        <Bars3Icon className="w-5 h-5 text-academic-600" />
                    </button>
                    <div className="flex items-center gap-2">
                        <AcademicCapIcon className="w-5 h-5 text-emerald-600" />
                        <span className="font-bold text-navy-900 text-sm">Espace Étudiant</span>
                    </div>
                </header>

                {/* Main content */}
                <main className="flex-1 overflow-y-auto p-6 bg-academic-50">
                    <Outlet />
                </main>
            </div>
        </div>
    )
}
