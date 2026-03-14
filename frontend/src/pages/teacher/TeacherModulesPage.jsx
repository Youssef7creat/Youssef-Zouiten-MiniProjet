import { useEffect, useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import api from '../../services/api'
import { BookOpenIcon } from '@heroicons/react/24/outline'

export default function TeacherModulesPage() {
    const { profile } = useAuth()
    const [modules, setModules] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        api.get('/modules')
            .then(res => setModules(res.data.data || res.data))
            .finally(() => setLoading(false))
    }, [])

    const getHierarchy = (m) => {
        const ay = m.academic_year
        if (!ay) return '—'
        const level = ay.academic_level
        const branch = level?.branch
        return [branch?.department?.name, branch?.name, level?.name, ay.name].filter(Boolean).join(' › ')
    }

    return (
        <div className="space-y-6">
            <div className="page-header">
                <div>
                    <h1 className="page-title">Mes modules</h1>
                    <p className="page-subtitle">Liste des modules sous votre responsabilité académique</p>
                </div>
            </div>

            <div className="card !p-0 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="table-academic">
                        <thead>
                            <tr>
                                {['Module', 'Code', 'Semestre', 'Coefficient', 'Classe'].map(h => <th key={h}>{h}</th>)}
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan={5} className="py-12">
                                    <div className="flex justify-center"><div className="spinner" /></div>
                                </td></tr>
                            ) : modules.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="py-12">
                                        <div className="empty-state">
                                            <div className="empty-state-icon"><BookOpenIcon className="w-6 h-6" /></div>
                                            <p className="empty-state-title">Aucun module assigné</p>
                                            <p className="empty-state-desc">Vous n'avez pas encore été affecté à des modules d'enseignement.</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : modules.map(m => (
                                <tr key={m.id}>
                                    <td className="font-semibold text-academic-800">{m.title}</td>
                                    <td>
                                        <span className="font-mono text-xs text-academic-500 bg-academic-100 px-2 py-0.5 rounded">
                                            {m.code}
                                        </span>
                                    </td>
                                    <td><span className="badge badge-navy">{m.semester}</span></td>
                                    <td className="text-academic-600 font-medium">{m.coefficient}</td>
                                    <td className="text-academic-500 text-xs font-medium leading-tight max-w-xs">{getHierarchy(m)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}
