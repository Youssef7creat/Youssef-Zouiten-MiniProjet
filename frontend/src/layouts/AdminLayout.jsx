import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import {
    HomeIcon, AcademicCapIcon, UserGroupIcon, UsersIcon,
    BookOpenIcon, CalendarIcon, ChartBarIcon, DocumentTextIcon,
    UserCircleIcon, ArrowRightOnRectangleIcon, Bars3Icon, XMarkIcon,
    BuildingLibraryIcon, BuildingOfficeIcon, Square3Stack3DIcon
} from '@heroicons/react/24/outline'
import { useState } from 'react'

const allNavItems = [
    { to: '/dashboard',   label: 'Tableau de bord',    icon: HomeIcon,               roles: ['admin', 'teacher', 'student'] },
    { to: '/departments', label: 'Départements',       icon: BuildingOfficeIcon,     roles: ['admin'] },
    { to: '/branches',    label: 'Branches',           icon: Square3Stack3DIcon,     roles: ['admin'] },
    { to: '/students',    label: 'Étudiants',           icon: UserGroupIcon,          roles: ['admin', 'teacher'] },
    { to: '/teachers',    label: 'Enseignants',          icon: UsersIcon,              roles: ['admin'] },
    { to: '/classes',     label: 'Classes',              icon: AcademicCapIcon,        roles: ['admin'] },
    { to: '/modules',     label: 'Modules',              icon: BookOpenIcon,           roles: ['admin', 'teacher', 'student'] },
    { to: '/schedules',   label: 'Emplois du temps',    icon: CalendarIcon,           roles: ['admin', 'teacher', 'student'] },
    { to: '/grades',      label: 'Notes',                icon: ChartBarIcon,           roles: ['admin', 'teacher', 'student'] },
    { to: '/documents',   label: 'Documents',            icon: DocumentTextIcon,       roles: ['admin', 'teacher', 'student'] },
]

const roleLabels = { admin: 'Administrateur', teacher: 'Enseignant', student: 'Étudiant' }
const roleBadgeClasses = {
    admin:   'bg-navy-700 text-blue-100',
    teacher: 'bg-emerald-800/60 text-emerald-200',
    student: 'bg-amber-800/60 text-amber-200',
}

function Sidebar({ open, onClose }) {
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const navItems = allNavItems.filter(i => i.roles.includes(user?.role))

    const handleLogout = async () => {
        await logout()
        navigate('/login')
    }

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
                    <div className="w-9 h-9 bg-white/10 rounded-lg flex items-center justify-center shrink-0 ring-1 ring-white/20">
                        <BuildingLibraryIcon className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="font-bold text-sm text-white leading-tight truncate">GestAcadémique</div>
                        <div className="text-navy-400 text-xs mt-0.5">Espace Administration</div>
                    </div>
                    <button
                        className="lg:hidden p-1 rounded hover:bg-navy-800 transition-colors"
                        onClick={onClose}
                    >
                        <XMarkIcon className="w-5 h-5 text-navy-400" />
                    </button>
                </div>

                {/* ── Navigation ── */}
                <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
                    <p className="px-3 mb-2 text-[10px] font-semibold text-navy-500 uppercase tracking-widest">
                        Menu principal
                    </p>
                    {navItems.map(({ to, label, icon: Icon }) => (
                        <NavLink
                            key={to}
                            to={to}
                            onClick={onClose}
                            className={({ isActive }) =>
                                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group
                                ${isActive
                                    ? 'bg-white/10 text-white border-l-2 border-blue-400 pl-[10px]'
                                    : 'text-navy-300 hover:bg-white/5 hover:text-white border-l-2 border-transparent pl-[10px]'
                                }`
                            }
                        >
                            <Icon className="w-4.5 h-4.5 w-5 h-5 shrink-0 opacity-80 group-hover:opacity-100" />
                            {label}
                        </NavLink>
                    ))}
                </nav>

                {/* ── User footer ── */}
                <div className="px-3 pb-4 pt-3 border-t border-navy-800 space-y-1">
                    <NavLink
                        to="/profile"
                        onClick={onClose}
                        className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-white/5 transition-colors group"
                    >
                        <div className="w-8 h-8 rounded-full bg-white/10 ring-1 ring-white/20 flex items-center justify-center text-sm font-bold text-white shrink-0">
                            {user?.name?.[0]?.toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium text-white truncate">{user?.name}</div>
                            <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${roleBadgeClasses[user?.role]}`}>
                                {roleLabels[user?.role]}
                            </span>
                        </div>
                    </NavLink>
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

export default function AdminLayout() {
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
                        <BuildingLibraryIcon className="w-5 h-5 text-navy-800" />
                        <span className="font-bold text-navy-900 text-sm">GestAcadémique</span>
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
