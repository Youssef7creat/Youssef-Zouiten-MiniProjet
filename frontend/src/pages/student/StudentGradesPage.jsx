import { useEffect, useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import api from '../../services/api'
import { ChartBarIcon, DocumentCheckIcon } from '@heroicons/react/24/outline'

export default function StudentGradesPage() {
    const { profile } = useAuth()
    const [grades,   setGrades]  = useState([])
    const [average,  setAverage] = useState(null)
    const [loading,  setLoading] = useState(true)

    useEffect(() => {
        if (!profile?.id) {
            setLoading(false)
            return
        }
        setLoading(true)
        Promise.all([
            api.get('/grades', { params: { student_id: profile.id } }),
            api.get(`/grades/student/${profile.id}/average`),
        ]).then(([gradesRes, avgRes]) => {
            setGrades(gradesRes.data.data || gradesRes.data)
            setAverage(avgRes.data)
        }).finally(() => setLoading(false))
    }, [profile?.id])

    return (
        <div className="space-y-6">
            <div className="page-header">
                <div>
                    <h1 className="page-title">Mes notes</h1>
                    <p className="page-subtitle">Résultats de vos évaluations académiques</p>
                </div>
            </div>

            {/* Average Card */}
            {average && (
                <div className={`rounded-2xl p-6 text-white flex items-center flex-wrap gap-5 shadow-sm ${
                    (average.general_average ?? 0) >= 10 
                        ? 'bg-gradient-to-r from-emerald-600 to-emerald-700' 
                        : 'bg-gradient-to-r from-red-600 to-red-700'
                }`}>
                    <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center shrink-0">
                        <ChartBarIcon className="w-8 h-8" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="text-4xl font-bold">
                            {average.general_average ?? 'N/A'}
                            <span className="text-xl font-normal opacity-80">/20</span>
                        </div>
                        <div className="text-white/80 text-sm mt-1 font-medium tracking-wide">Moyenne générale pondérée</div>
                    </div>
                    <div className="text-right shrink-0">
                        <div className="text-2xl font-bold">{grades.length}</div>
                        <div className="text-white/80 text-sm mt-1 font-medium tracking-wide">évaluation(s)</div>
                    </div>
                </div>
            )}

            {/* Per-module breakdown */}
            <div className="card !p-0 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="table-academic">
                        <thead>
                            <tr>
                                {['Module', "Type d'évaluation", 'Note', 'Semestre'].map(h => <th key={h}>{h}</th>)}
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan={4} className="py-12">
                                    <div className="flex justify-center"><div className="spinner" /></div>
                                </td></tr>
                            ) : grades.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="py-12">
                                        <div className="empty-state">
                                            <div className="empty-state-icon"><DocumentCheckIcon className="w-6 h-6" /></div>
                                            <p className="empty-state-title">Aucune note disponible</p>
                                            <p className="empty-state-desc">Vos résultats apparaîtront ici après la saisie par l'administration.</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : grades.map(g => (
                                <tr key={g.id}>
                                    <td className="font-semibold text-academic-800">{g.module?.title}</td>
                                    <td><span className="badge badge-slate">{g.exam_type}</span></td>
                                    <td>
                                        <span className={`font-bold text-base ${g.grade >= 10 ? 'text-emerald-600' : 'text-red-600'}`}>
                                            {g.grade}<span className="text-xs font-normal text-academic-400">/20</span>
                                        </span>
                                    </td>
                                    <td><span className="badge badge-navy">{g.semester}</span></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}
