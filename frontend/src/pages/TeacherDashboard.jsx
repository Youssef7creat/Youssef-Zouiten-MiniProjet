import { useEffect, useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { Link } from 'react-router-dom'
import api from '../services/api'
import {
    BookOpenIcon, CalendarIcon, DocumentTextIcon, UserGroupIcon,
    ChartBarIcon, ClockIcon, AcademicCapIcon, ArrowRightIcon
} from '@heroicons/react/24/outline'

const DAYS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi']

const quickLinks = [
    { to: '/teacher/students',  icon: UserGroupIcon,   label: 'Mes étudiants',         sub: 'Consulter la liste',           color: 'bg-emerald-50 text-emerald-700' },
    { to: '/teacher/grades',    icon: ChartBarIcon,    label: 'Notes',                  sub: 'Saisir ou consulter les notes', color: 'bg-violet-50 text-violet-700' },
    { to: '/teacher/documents', icon: DocumentTextIcon,label: 'Documents',               sub: 'Partager des ressources',      color: 'bg-amber-50 text-amber-700' },
    { to: '/teacher/modules',   icon: BookOpenIcon,    label: 'Mes modules',            sub: 'Gérer les enseignements',      color: 'bg-sky-50 text-sky-700' },
]

export default function TeacherDashboard() {
    const { user, profile } = useAuth()
    const [data, setData]   = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        api.get('/dashboard')
            .then(res => setData(res.data))
            .finally(() => setLoading(false))
    }, [])

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <div className="spinner" />
        </div>
    )

    const teacher       = data?.teacher
    const stats         = data?.stats || {}
    const today         = DAYS[new Date().getDay()]
    const todaySchedules = (teacher?.schedules || []).filter(s => s.day_of_week === today)

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-sky-100 rounded-2xl flex items-center justify-center">
                    <AcademicCapIcon className="w-6 h-6 text-sky-700" />
                </div>
                <div>
                    <h1 className="page-title">Tableau de bord enseignant</h1>
                    <p className="page-subtitle">
                        {new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                    </p>
                </div>
            </div>

            {/* Teacher identity banner */}
            <div className="bg-gradient-to-r from-navy-800 to-navy-700 rounded-2xl p-5 text-white flex flex-wrap items-center gap-4">
                <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center ring-1 ring-white/20 shrink-0 text-lg font-bold">
                    {(profile?.first_name || user?.name)?.[0]?.toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                    <div className="font-semibold text-base text-white">
                        {profile?.first_name} {profile?.last_name}
                    </div>
                    <div className="text-navy-300 text-sm">{profile?.specialty || 'Enseignant'}</div>
                </div>
                <div className="text-right shrink-0">
                    <div className="text-[10px] text-navy-400 uppercase tracking-wider mb-0.5">Email institutionnel</div>
                    <div className="font-medium text-sm text-white">{user?.email}</div>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                    { to: '/teacher/modules',  label: 'Modules enseignés',  value: stats.modules ?? 0,   icon: BookOpenIcon,    color: 'bg-sky-100 text-sky-700'     },
                    { to: '/teacher/schedule', label: 'Créneaux / semaine', value: stats.schedules ?? 0, icon: CalendarIcon,    color: 'bg-violet-100 text-violet-700' },
                    { to: '/teacher/documents',label: 'Documents partagés', value: stats.documents ?? 0, icon: DocumentTextIcon,color: 'bg-amber-100 text-amber-700'   },
                ].map(({ to, label, value, icon: Icon, color }) => (
                    <Link
                        key={to}
                        to={to}
                        className="bg-white rounded-xl border border-academic-100 shadow-card hover:shadow-card-md transition-all duration-200 p-5 flex items-center gap-4 group"
                    >
                        <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${color} group-hover:scale-110 transition-transform`}>
                            <Icon className="w-5 h-5" />
                        </div>
                        <div>
                            <div className="text-2xl font-bold text-academic-900">{value}</div>
                            <div className="text-xs font-medium text-academic-500 mt-0.5">{label}</div>
                        </div>
                        <ArrowRightIcon className="w-4 h-4 text-academic-300 ml-auto group-hover:text-sky-500 transition-colors" />
                    </Link>
                ))}
            </div>

            {/* Today + Quick links */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Today's schedule */}
                <div className="card">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="section-title flex items-center gap-2 mb-0 border-0 pb-0">
                            <ClockIcon className="w-4 h-4 text-sky-500" />
                            Cours du jour · {today}
                        </h2>
                        <Link to="/teacher/schedule" className="text-xs font-medium text-sky-600 hover:text-sky-700 flex items-center gap-1">
                            Voir tout <ArrowRightIcon className="w-3.5 h-3.5" />
                        </Link>
                    </div>
                    {todaySchedules.length === 0 ? (
                        <div className="empty-state py-10">
                            <div className="empty-state-icon">
                                <CalendarIcon className="w-6 h-6" />
                            </div>
                            <p className="empty-state-title">Aucun cours aujourd'hui</p>
                            <p className="empty-state-desc">Pas de séance prévue pour ce jour.</p>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {todaySchedules.map(s => (
                                <div key={s.id} className="flex gap-3 p-3 rounded-xl border border-academic-100 hover:bg-academic-50 transition-colors">
                                    <div className="text-center w-16 shrink-0 border-r border-academic-100 pr-3">
                                        <div className="font-bold text-sky-600 text-sm">{s.start_time?.slice(0, 5)}</div>
                                        <div className="text-[10px] text-academic-400">{s.end_time?.slice(0, 5)}</div>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="font-semibold text-academic-800 text-sm">{s.module?.title}</div>
                                        <div className="text-xs text-academic-400 mt-0.5">Salle {s.room} · {s.academic_year?.name}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Quick links */}
                <div className="card">
                    <h2 className="section-title">Accès rapide</h2>
                    <div className="space-y-1.5">
                        {quickLinks.map(({ to, icon: Icon, label, sub, color }) => (
                            <Link
                                key={to}
                                to={to}
                                className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-academic-50 transition-colors group"
                            >
                                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
                                    <Icon className="w-5 h-5" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="text-sm font-semibold text-academic-800 group-hover:text-navy-700">{label}</div>
                                    <div className="text-xs text-academic-400">{sub}</div>
                                </div>
                                <ArrowRightIcon className="w-4 h-4 text-academic-300 group-hover:text-navy-500 transition-colors" />
                            </Link>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}
