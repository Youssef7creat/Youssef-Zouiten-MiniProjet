import { useEffect, useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import {
    BookOpenIcon, CalendarIcon, DocumentTextIcon, UserGroupIcon,
    ChartBarIcon, ClockIcon, AcademicCapIcon
} from '@heroicons/react/24/outline'

const DAYS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi']

export default function TeacherDashboardPage() {
    const { user, profile } = useAuth()
    const [data, setData] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        api.get('/dashboard')
            .then(res => setData(res.data))
            .finally(() => setLoading(false))
    }, [])

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <div className="animate-spin w-8 h-8 border-4 border-sky-600 border-t-transparent rounded-full" />
        </div>
    )

    const teacher = data?.teacher
    const stats = data?.stats || {}
    const today = DAYS[new Date().getDay()]
    const todaySchedules = (teacher?.schedules || []).filter(s => s.day_of_week === today)

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="page-title">
                    Bonjour, {profile?.first_name || user?.name?.split(' ')[0]} 👋
                </h1>
                <p className="page-subtitle">
                    {new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </p>
            </div>

            {/* Teacher Banner */}
            <div className="bg-gradient-to-r from-sky-600 to-sky-700 rounded-2xl p-5 text-white flex flex-wrap items-center gap-4">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center shrink-0">
                    <AcademicCapIcon className="w-7 h-7" />
                </div>
                <div className="flex-1">
                    <div className="font-semibold text-lg">{profile?.first_name} {profile?.last_name}</div>
                    <div className="text-sky-100 text-sm">{profile?.specialty || 'Enseignant'}</div>
                </div>
                <div className="text-right">
                    <div className="text-xs text-sky-200 uppercase tracking-wide">Email</div>
                    <div className="font-medium text-sm">{user?.email}</div>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Link to="/teacher/modules" className="card flex items-center gap-4 hover:shadow-md transition-shadow group">
                    <div className="w-12 h-12 bg-sky-100 text-sky-600 rounded-xl flex items-center justify-center group-hover:bg-sky-600 group-hover:text-white transition-colors">
                        <BookOpenIcon className="w-6 h-6" />
                    </div>
                    <div>
                        <div className="text-2xl font-bold text-slate-800">{stats.modules ?? 0}</div>
                        <div className="text-sm text-slate-500">Modules enseignés</div>
                    </div>
                </Link>

                <Link to="/teacher/schedule" className="card flex items-center gap-4 hover:shadow-md transition-shadow group">
                    <div className="w-12 h-12 bg-violet-100 text-violet-600 rounded-xl flex items-center justify-center group-hover:bg-violet-600 group-hover:text-white transition-colors">
                        <CalendarIcon className="w-6 h-6" />
                    </div>
                    <div>
                        <div className="text-2xl font-bold text-slate-800">{stats.schedules ?? 0}</div>
                        <div className="text-sm text-slate-500">Créneaux / semaine</div>
                    </div>
                </Link>

                <Link to="/teacher/documents" className="card flex items-center gap-4 hover:shadow-md transition-shadow group">
                    <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-xl flex items-center justify-center group-hover:bg-amber-600 group-hover:text-white transition-colors">
                        <DocumentTextIcon className="w-6 h-6" />
                    </div>
                    <div>
                        <div className="text-2xl font-bold text-slate-800">{stats.documents ?? 0}</div>
                        <div className="text-sm text-slate-500">Documents partagés</div>
                    </div>
                </Link>
            </div>

            {/* Today & Modules */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Today's schedule */}
                <div className="card">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-base font-semibold text-slate-700 flex items-center gap-2">
                            <ClockIcon className="w-5 h-5 text-sky-500" />
                            Cours du jour · {today}
                        </h2>
                        <Link to="/teacher/schedule" className="text-xs text-sky-600 hover:text-sky-700 font-medium">Voir tout →</Link>
                    </div>
                    {todaySchedules.length === 0 ? (
                        <div className="text-center py-8 text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                            Aucun cours prévu aujourd'hui.
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {todaySchedules.map(s => (
                                <div key={s.id} className="flex gap-3 p-3 rounded-xl border border-slate-100 hover:shadow-sm transition-shadow">
                                    <div className="text-center w-20 shrink-0">
                                        <div className="font-bold text-sky-600 text-sm">{s.start_time?.slice(0, 5)}</div>
                                        <div className="text-xs text-slate-400">{s.end_time?.slice(0, 5)}</div>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="font-semibold text-slate-800 text-sm">{s.module?.title}</div>
                                        <div className="text-xs text-slate-400 mt-0.5">
                                            Salle {s.room} · {s.academic_year?.name}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Quick links */}
                <div className="card">
                    <h2 className="text-base font-semibold text-slate-700 mb-4">Accès rapide</h2>
                    <div className="space-y-2">
                        {[
                            { to: '/teacher/students', icon: UserGroupIcon, label: 'Mes étudiants', color: 'bg-green-50 text-green-600' },
                            { to: '/teacher/grades', icon: ChartBarIcon, label: 'Saisir / voir les notes', color: 'bg-purple-50 text-purple-600' },
                            { to: '/teacher/documents', icon: DocumentTextIcon, label: 'Uploader un document', color: 'bg-amber-50 text-amber-600' },
                            { to: '/teacher/modules', icon: BookOpenIcon, label: 'Mes modules', color: 'bg-sky-50 text-sky-600' },
                        ].map(item => (
                            <Link key={item.to} to={item.to}
                                className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-50 transition-colors group">
                                <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${item.color}`}>
                                    <item.icon className="w-5 h-5" />
                                </div>
                                <span className="text-sm font-medium text-slate-700 group-hover:text-sky-700">{item.label}</span>
                                <span className="ml-auto text-slate-300 group-hover:text-sky-400 text-lg">›</span>
                            </Link>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}
