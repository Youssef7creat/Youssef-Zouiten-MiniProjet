import { useEffect, useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import api from '../../services/api'
import Toast from '../../components/Toast'
import { DocumentTextIcon, ArrowDownTrayIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline'

export default function StudentDocumentsPage() {
    const { profile } = useAuth()
    const [documents, setDocuments] = useState([])
    const [loading, setLoading]     = useState(true)
    const [search, setSearch]       = useState('')
    const [toast, setToast]         = useState(null)

    useEffect(() => {
        if (!profile?.academic_year_id) {
            setLoading(false)
            return
        }
        setLoading(true)
        api.get('/documents', { params: { academic_year_id: profile.academic_year_id } })
            .then(res => setDocuments(res.data.data || res.data))
            .finally(() => setLoading(false))
    }, [profile?.academic_year_id])

    const handleDownload = async (id, filename) => {
        try {
            const response = await api.get(`/documents/${id}/download`, { responseType: 'blob' })
            const url = window.URL.createObjectURL(new Blob([response.data]))
            const link = document.createElement('a')
            link.href = url
            link.setAttribute('download', filename)
            document.body.appendChild(link)
            link.click()
            link.remove()
        } catch {
            setToast({ message: 'Erreur lors du téléchargement du document.', type: 'error' })
        }
    }

    const filtered = documents.filter(d =>
        !search || d.title?.toLowerCase().includes(search.toLowerCase()) || d.module?.title?.toLowerCase().includes(search.toLowerCase())
    )

    return (
        <div className="space-y-6">
            {toast && <Toast {...toast} onClose={() => setToast(null)} />}

            <div className="page-header">
                <div>
                    <h1 className="page-title">Mes documents</h1>
                    <p className="page-subtitle">Supports de cours, TD, TP et ressources pédagogiques</p>
                </div>
            </div>

            {/* Search */}
            <div className="card-sm">
                <div className="flex items-center gap-3">
                    <MagnifyingGlassIcon className="w-4 h-4 text-academic-400 shrink-0" />
                    <input
                        className="flex-1 text-sm outline-none bg-transparent text-academic-700 placeholder-academic-400"
                        placeholder="Rechercher par titre ou module..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>
            </div>

            {/* Documents grid */}
            {loading ? (
                <div className="flex justify-center py-12"><div className="spinner" /></div>
            ) : filtered.length === 0 ? (
                <div className="card">
                    <div className="empty-state">
                        <div className="empty-state-icon"><DocumentTextIcon className="w-6 h-6" /></div>
                        <p className="empty-state-title">Aucun document disponible</p>
                        <p className="empty-state-desc">Vos enseignants n'ont pas encore partagé de supports de cours pour cette classe.</p>
                    </div>
                </div>
            ) : (
                <div className="card !p-0 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="table-academic">
                            <thead>
                                <tr>
                                    {['Document', 'Module', 'Détails', 'Action'].map(h => <th key={h}>{h}</th>)}
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map(d => (
                                    <tr key={d.id}>
                                        <td>
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-xl bg-navy-50 flex items-center justify-center text-navy-600 shrink-0">
                                                    <DocumentTextIcon className="w-5 h-5" />
                                                </div>
                                                <div>
                                                    <div className="font-semibold text-academic-800">{d.title}</div>
                                                    {d.description && (
                                                        <div className="text-xs text-academic-500 mt-0.5 max-w-sm truncate">{d.description}</div>
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <span className="badge badge-slate">{d.module?.title}</span>
                                        </td>
                                        <td>
                                            <div className="text-xs font-semibold text-academic-600">
                                                {d.file_type?.split('/').pop()?.toUpperCase() || 'PDF'}
                                            </div>
                                            <div className="text-xs text-academic-400 mt-0.5">
                                                {new Date(d.created_at).toLocaleDateString('fr-FR')}
                                            </div>
                                        </td>
                                        <td>
                                            <button
                                                className="btn-secondary !py-1.5 !px-3 font-medium flex items-center gap-2"
                                                onClick={() => handleDownload(d.id, d.file_name)}
                                            >
                                                <ArrowDownTrayIcon className="w-4 h-4" />
                                                Télécharger
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    )
}
