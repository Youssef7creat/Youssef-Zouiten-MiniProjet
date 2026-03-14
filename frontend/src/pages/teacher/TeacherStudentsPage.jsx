import { useEffect, useState } from 'react'
import api from '../../services/api'
import { UserGroupIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline'
import HierarchySelector from '../../components/HierarchySelector'

export default function TeacherStudentsPage() {
    const [students, setStudents]         = useState([])
    const [filterYearId, setFilterYearId] = useState('')
    const [search, setSearch]             = useState('')
    const [loading, setLoading]           = useState(false)

    useEffect(() => {
        if (!filterYearId) { setStudents([]); return }
        setLoading(true)
        api.get('/students', { params: { academic_year_id: filterYearId } })
            .then(r => setStudents(r.data.data || r.data))
            .finally(() => setLoading(false))
    }, [filterYearId])

    const filtered = students.filter(s =>
        !search || `${s.first_name} ${s.last_name} ${s.matricule}`.toLowerCase().includes(search.toLowerCase())
    )

    return (
        <div className="space-y-6">
            <div className="page-header">
                <div>
                    <h1 className="page-title">Mes étudiants</h1>
                    <p className="page-subtitle">Consultez la liste des étudiants inscrits dans vos classes</p>
                </div>
            </div>

            <div className="card">
                <p className="text-xs font-semibold text-academic-500 uppercase tracking-wider mb-3">Contexte académique</p>
                <HierarchySelector value={filterYearId} onChange={setFilterYearId} />
            </div>

            {filterYearId ? (
                <div className="space-y-4">
                    <div className="card-sm">
                        <div className="flex items-center gap-3">
                            <MagnifyingGlassIcon className="w-4 h-4 text-academic-400 shrink-0" />
                            <input
                                className="flex-1 text-sm outline-none bg-transparent text-academic-700 placeholder-academic-400"
                                placeholder="Rechercher par nom, prénom ou matricule..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="card !p-0 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="table-academic">
                                <thead>
                                    <tr>
                                        {['Étudiant', 'Matricule', 'Téléphone', 'Adresse'].map(h => <th key={h}>{h}</th>)}
                                    </tr>
                                </thead>
                                <tbody>
                                    {loading ? (
                                        <tr><td colSpan={4} className="py-12">
                                            <div className="flex justify-center"><div className="spinner" /></div>
                                        </td></tr>
                                    ) : filtered.length === 0 ? (
                                        <tr>
                                            <td colSpan={4} className="py-12">
                                                <div className="empty-state">
                                                    <div className="empty-state-icon"><UserGroupIcon className="w-6 h-6" /></div>
                                                    <p className="empty-state-title">Aucun étudiant trouvé</p>
                                                    <p className="empty-state-desc">Cette classe ne contient aucun étudiant ou votre recherche n'a donné aucun résultat.</p>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : filtered.map(s => (
                                        <tr key={s.id}>
                                            <td>
                                                <div className="flex items-center gap-3">
                                                    <div className="w-9 h-9 bg-navy-100 text-navy-800 rounded-xl flex items-center justify-center text-sm font-bold shrink-0">
                                                        {s.first_name?.[0]?.toUpperCase()}
                                                    </div>
                                                    <div className="font-semibold text-academic-800">
                                                        {s.first_name} {s.last_name}
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <span className="font-mono text-xs text-academic-500 bg-academic-100 px-2 py-0.5 rounded">
                                                    {s.matricule}
                                                </span>
                                            </td>
                                            <td className="text-academic-500">{s.phone || '—'}</td>
                                            <td className="text-academic-500 truncate max-w-[200px]">{s.address || '—'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        {!loading && filtered.length > 0 && (
                            <div className="px-5 py-3 bg-academic-50 border-t border-academic-100 text-xs font-semibold text-academic-400 text-right">
                                {filtered.length} étudiant{filtered.length > 1 ? 's' : ''} affiché{filtered.length > 1 ? 's' : ''}
                            </div>
                        )}
                    </div>
                </div>
            ) : (
                <div className="card">
                    <div className="empty-state">
                        <div className="empty-state-icon"><UserGroupIcon className="w-6 h-6" /></div>
                        <p className="empty-state-title">Aucune classe sélectionnée</p>
                        <p className="empty-state-desc">Veuillez choisir un contexte académique ci-dessus pour afficher la liste des étudiants.</p>
                    </div>
                </div>
            )}
        </div>
    )
}
