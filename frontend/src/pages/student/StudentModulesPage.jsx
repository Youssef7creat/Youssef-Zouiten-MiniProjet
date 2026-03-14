import { useEffect, useState, useCallback } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import api from '../../services/api'
import { BookOpenIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline'

export default function StudentModulesPage() {
    const { profile } = useAuth()
    const [modules, setModules]   = useState([])
    const [loading, setLoading]   = useState(true)
    const [search,  setSearch]    = useState('')

    const fetchModules = useCallback(() => {
        if (!profile?.academic_year_id) {
            setLoading(false)
            return
        }
        setLoading(true)
        api.get('/modules', { params: { academic_year_id: profile.academic_year_id } })
            .then(res => setModules(res.data.data || res.data))
            .finally(() => setLoading(false))
    }, [profile?.academic_year_id])

    useEffect(() => { fetchModules() }, [fetchModules])

    const filtered = modules.filter(m =>
        !search || m.title?.toLowerCase().includes(search.toLowerCase()) || m.code?.toLowerCase().includes(search.toLowerCase())
    )

    return (
        <div className="space-y-6">
            <div className="page-header">
                <div>
                    <h1 className="page-title">Mes modules</h1>
                    <p className="page-subtitle">Liste des modules d'enseignement de votre cursus</p>
                </div>
            </div>

            {/* Search */}
            <div className="card-sm">
                <div className="flex items-center gap-3">
                    <MagnifyingGlassIcon className="w-4 h-4 text-academic-400 shrink-0" />
                    <input
                        className="flex-1 text-sm outline-none bg-transparent text-academic-700 placeholder-academic-400"
                        placeholder="Rechercher par titre ou code..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>
            </div>

            {/* Table */}
            <div className="card !p-0 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="table-academic">
                        <thead>
                            <tr>
                                {['Module', 'Code', 'Semestre', 'Coefficient', 'Enseignant responsable'].map(h => (
                                    <th key={h}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan={5} className="py-12">
                                    <div className="flex justify-center"><div className="spinner" /></div>
                                </td></tr>
                            ) : filtered.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="py-12">
                                        <div className="empty-state">
                                            <div className="empty-state-icon"><BookOpenIcon className="w-6 h-6" /></div>
                                            <p className="empty-state-title">Aucun module trouvé</p>
                                            <p className="empty-state-desc">Aucun enseignement n'est associé à votre classe ou ne correspond à votre recherche.</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : filtered.map(m => (
                                <tr key={m.id}>
                                    <td className="font-semibold text-academic-800">{m.title}</td>
                                    <td>
                                        <span className="font-mono text-xs text-academic-500 bg-academic-100 px-2 py-0.5 rounded">
                                            {m.code}
                                        </span>
                                    </td>
                                    <td><span className="badge badge-navy">{m.semester}</span></td>
                                    <td className="text-academic-600 font-medium">{m.coefficient}</td>
                                    <td className="text-academic-500">
                                        {m.teacher ? `${m.teacher.first_name} ${m.teacher.last_name}` : '—'}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {!loading && filtered.length > 0 && (
                <p className="text-xs text-academic-400 text-right font-medium">
                    {filtered.length} module{filtered.length > 1 ? 's' : ''} affiché{filtered.length > 1 ? 's' : ''}
                </p>
            )}
        </div>
    )
}
