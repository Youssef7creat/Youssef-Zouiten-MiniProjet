import { useEffect, useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import api from '../services/api'
import StatCard from '../components/StatCard'
import {
    UserGroupIcon, UsersIcon, BookOpenIcon, DocumentTextIcon,
    CalendarIcon, ChartBarIcon, AcademicCapIcon, ClockIcon,
    BuildingLibraryIcon, ArrowRightIcon
} from '@heroicons/react/24/outline'

export default function DashboardPage() {
    const { user } = useAuth()
    const [data, setData] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        api.get('/dashboard').then(res => setData(res.data)).finally(() => setLoading(false))
    }, [])

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <div className="spinner" />
        </div>
    )

    // ─── ADMIN ──────────────────────────────────────────────────────────────────
    if (data?.role === 'admin') return (
        <div className="space-y-6">
            {/* Page header */}
            <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-navy-100 rounded-2xl flex items-center justify-center">
                    <BuildingLibraryIcon className="w-6 h-6 text-navy-700" />
                </div>
                <div>
                    <h1 className="page-title">Tableau de bord administrateur</h1>
                    <p className="page-subtitle">
                        {new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                    </p>
                </div>
            </div>

            {/* Stat cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                <StatCard title="Étudiants"   value={data.stats.students}  icon={<UserGroupIcon className="w-5 h-5" />}      color="navy" />
                <StatCard title="Enseignants" value={data.stats.teachers}  icon={<UsersIcon className="w-5 h-5" />}          color="blue" />
                <StatCard title="Classes"     value={data.stats.classes}   icon={<AcademicCapIcon className="w-5 h-5" />}    color="purple" />
                <StatCard title="Modules"     value={data.stats.modules}   icon={<BookOpenIcon className="w-5 h-5" />}       color="green" />
                <StatCard title="Documents"   value={data.stats.documents} icon={<DocumentTextIcon className="w-5 h-5" />}   color="yellow" />
            </div>

            {/* Recent info */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent students */}
                <div className="card">
                    <h2 className="section-title flex items-center gap-2">
                        <UserGroupIcon className="w-4 h-4 text-navy-600" />
                        Derniers étudiants inscrits
                    </h2>
                    <div className="space-y-3">
                        {data.recent_students?.map(s => (
                            <div key={s.id} className="flex items-center gap-3 py-2 border-b border-academic-50 last:border-0">
                                <div className="w-9 h-9 bg-navy-100 text-navy-700 rounded-full flex items-center justify-center text-sm font-bold shrink-0">
                                    {s.first_name?.[0]}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="text-sm font-semibold text-academic-800 truncate">{s.first_name} {s.last_name}</div>
                                    <div className="text-xs text-academic-400">{s.matricule} · {s.academic_year?.name}</div>
                                </div>
                            </div>
                        ))}
                        {!data.recent_students?.length && (
                            <p className="text-sm text-academic-400 text-center py-4">Aucun étudiant inscrit récemment.</p>
                        )}
                    </div>
                </div>

                {/* Recent documents */}
                <div className="card">
                    <h2 className="section-title flex items-center gap-2">
                        <DocumentTextIcon className="w-4 h-4 text-navy-600" />
                        Derniers documents ajoutés
                    </h2>
                    <div className="space-y-3">
                        {data.recent_documents?.map(d => (
                            <div key={d.id} className="flex items-center gap-3 py-2 border-b border-academic-50 last:border-0">
                                <div className="w-9 h-9 bg-emerald-100 text-emerald-600 rounded-lg flex items-center justify-center shrink-0">
                                    <DocumentTextIcon className="w-4 h-4" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="text-sm font-semibold text-academic-800 truncate">{d.title}</div>
                                    <div className="text-xs text-academic-400">{d.module?.title}</div>
                                </div>
                            </div>
                        ))}
                        {!data.recent_documents?.length && (
                            <p className="text-sm text-academic-400 text-center py-4">Aucun document ajouté récemment.</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )

    // ─── STUDENT ─────────────────────────────────────────────────────────────────
    if (data?.role === 'student') return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center">
                    <AcademicCapIcon className="w-6 h-6 text-emerald-700" />
                </div>
                <div>
                    <h1 className="page-title">Tableau de bord étudiant</h1>
                    <p className="page-subtitle">
                        {new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                    </p>
                </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <StatCard title="Notes saisies"   value={data.stats.grades}  icon={<ChartBarIcon className="w-5 h-5" />}  color="navy" />
                <StatCard title="Modules"          value={data.stats.modules} icon={<BookOpenIcon className="w-5 h-5" />}  color="green" />
                <StatCard
                    title="Moyenne générale"
                    value={data.avg_grade ? `${data.avg_grade}/20` : 'N/A'}
                    icon={<AcademicCapIcon className="w-5 h-5" />}
                    color={data.avg_grade >= 10 ? 'green' : 'red'}
                    subtitle="Sur l'ensemble des modules"
                />
            </div>
            <div className="card">
                <h2 className="section-title flex items-center gap-2">
                    <ChartBarIcon className="w-4 h-4 text-navy-600" />
                    Mes dernières notes
                </h2>
                <div className="divide-y divide-academic-50">
                    {data.student?.grades?.slice(0, 6)?.map(g => (
                        <div key={g.id} className="flex items-center justify-between py-3">
                            <div>
                                <div className="text-sm font-semibold text-academic-800">{g.module?.title}</div>
                                <div className="text-xs text-academic-400 mt-0.5">{g.exam_type} · {g.semester}</div>
                            </div>
                            <span className={`badge ${g.grade >= 10 ? 'badge-green' : 'badge-red'} font-semibold text-sm`}>
                                {g.grade}/20
                            </span>
                        </div>
                    ))}
                    {!data.student?.grades?.length && (
                        <p className="text-sm text-academic-400 text-center py-6">Aucune note disponible pour le moment.</p>
                    )}
                </div>
            </div>
        </div>
    )

    return null
}
