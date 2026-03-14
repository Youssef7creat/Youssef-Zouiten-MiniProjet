import { useEffect, useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import {
    BookOpenIcon, ChartBarIcon, DocumentTextIcon, AcademicCapIcon,
    CalendarIcon, ClockIcon, CheckCircleIcon
} from '@heroicons/react/24/outline'

export default function StudentDashboard() {
    const { user, profile } = useAuth()
    const [data, setData] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        api.get('/dashboard')
            .then(res => setData(res.data))
            .finally(() => setLoading(false))
    }, [])

    const dept = profile?.academic_year?.academic_level?.branch?.department?.name
    const branch = profile?.academic_year?.academic_level?.branch?.name
    const level = profile?.academic_year?.academic_level?.name
    const year = profile?.academic_year?.name

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <div className="animate-spin w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full" />
        </div>
    )

    const stats = data?.stats || {}
    const grades = data?.student?.grades || []
    const avgGrade = data?.avg_grade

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

            {/* Academic Context Banner */}
            {dept && (
                <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 rounded-2xl p-5 text-white flex flex-wrap items-center gap-4">
                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center shrink-0">
                        <AcademicCapIcon className="w-7 h-7" />
                    </div>
                    <div className="flex-1">
                        <div className="font-semibold text-lg">{dept}</div>
                        <div className="text-emerald-100 text-sm">{branch} · {level} · {year}</div>
                    </div>
                    {profile?.matricule && (
                        <div className="text-right">
                            <div className="text-xs text-emerald-200 uppercase tracking-wide">Matricule</div>
                            <div className="font-mono font-bold text-lg">{profile.matricule}</div>
                        </div>
                    )}
                </div>
            )}

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Link to="/student/modules" className="card flex items-center gap-4 hover:shadow-md transition-shadow group">
                    <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors">
                        <BookOpenIcon className="w-6 h-6" />
                    </div>
                    <div>
                        <div className="text-2xl font-bold text-slate-800">{stats.modules ?? '—'}</div>
                        <div className="text-sm text-slate-500">Modules</div>
                    </div>
                </Link>

                <Link to="/student/grades" className="card flex items-center gap-4 hover:shadow-md transition-shadow group">
                    <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-xl flex items-center justify-center group-hover:bg-purple-600 group-hover:text-white transition-colors">
                        <ChartBarIcon className="w-6 h-6" />
                    </div>
                    <div>
                        <div className={`text-2xl font-bold ${avgGrade ? (avgGrade >= 10 ? 'text-emerald-600' : 'text-red-600') : 'text-slate-800'}`}>
                            {avgGrade ? `${avgGrade}/20` : '—'}
                        </div>
                        <div className="text-sm text-slate-500">Moyenne générale</div>
                    </div>
                </Link>

                <Link to="/student/documents" className="card flex items-center gap-4 hover:shadow-md transition-shadow group">
                    <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-xl flex items-center justify-center group-hover:bg-amber-600 group-hover:text-white transition-colors">
                        <DocumentTextIcon className="w-6 h-6" />
                    </div>
                    <div>
                        <div className="text-2xl font-bold text-slate-800">{stats.documents ?? '—'}</div>
                        <div className="text-sm text-slate-500">Documents</div>
                    </div>
                </Link>
            </div>

            {/* Grades preview & Schedule quick access */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Grades */}
                <div className="card">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-base font-semibold text-slate-700">Mes dernières notes</h2>
                        <Link to="/student/grades" className="text-xs text-emerald-600 hover:text-emerald-700 font-medium">Voir tout →</Link>
                    </div>
                    <div className="space-y-2">
                        {grades.slice(0, 6).map(g => (
                            <div key={g.id} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
                                <div>
                                    <div className="text-sm font-medium">{g.module?.title}</div>
                                    <div className="text-xs text-slate-400">{g.exam_type} · {g.semester}</div>
                                </div>
                                <span className={`text-sm font-bold px-2.5 py-1 rounded-lg ${g.grade >= 10 ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>
                                    {g.grade}/20
                                </span>
                            </div>
                        ))}
                        {grades.length === 0 && (
                            <p className="text-sm text-slate-400 py-4 text-center">Aucune note disponible pour le moment.</p>
                        )}
                    </div>
                </div>

                {/* Quick links */}
                <div className="card">
                    <h2 className="text-base font-semibold text-slate-700 mb-4">Accès rapide</h2>
                    <div className="space-y-2">
                        {[
                            { to: '/student/schedule', icon: CalendarIcon, label: 'Mon emploi du temps', color: 'bg-sky-50 text-sky-600' },
                            { to: '/student/modules', icon: BookOpenIcon, label: 'Mes modules', color: 'bg-blue-50 text-blue-600' },
                            { to: '/student/documents', icon: DocumentTextIcon, label: 'Mes documents de cours', color: 'bg-amber-50 text-amber-600' },
                            { to: '/profile', icon: AcademicCapIcon, label: 'Mon profil', color: 'bg-emerald-50 text-emerald-600' },
                        ].map(item => (
                            <Link key={item.to} to={item.to}
                                className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-50 transition-colors group">
                                <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${item.color}`}>
                                    <item.icon className="w-5 h-5" />
                                </div>
                                <span className="text-sm font-medium text-slate-700 group-hover:text-primary-700">{item.label}</span>
                                <span className="ml-auto text-slate-300 group-hover:text-primary-400 text-lg">›</span>
                            </Link>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}
