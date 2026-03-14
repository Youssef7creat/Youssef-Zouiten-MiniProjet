import { useEffect, useState } from 'react'
import api from '../../services/api'
import Modal from '../../components/Modal'
import Toast from '../../components/Toast'
import { PlusIcon, TrashIcon, ArrowDownTrayIcon, DocumentTextIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline'
import HierarchySelector from '../../components/HierarchySelector'

export default function TeacherDocumentsPage() {
    const [documents,     setDocuments]    = useState([])
    const [modules,       setModules]      = useState([])
    const [filterYearId,  setFilterYearId] = useState('')
    const [search,        setSearch]       = useState('')
    const [loading,       setLoading]      = useState(false)
    const [modalOpen,     setModalOpen]    = useState(false)
    const [uploading,     setUploading]    = useState(false)
    const [toast,         setToast]        = useState(null)
    
    // Form state
    const [title,       setTitle]       = useState('')
    const [description, setDescription] = useState('')
    const [moduleId,    setModuleId]    = useState('')
    const [file,        setFile]        = useState(null)

    const fetchDocuments = () => {
        if (!filterYearId) { setDocuments([]); return }
        setLoading(true)
        api.get('/documents', { params: { academic_year_id: filterYearId, ...(search && { search }) } })
            .then(res => setDocuments(res.data.data || res.data))
            .finally(() => setLoading(false))
    }

    useEffect(() => { fetchDocuments() }, [filterYearId, search])

    useEffect(() => {
        if (!filterYearId) { setModules([]); return }
        api.get('/modules', { params: { academic_year_id: filterYearId } })
            .then(res => setModules(res.data.data || res.data))
    }, [filterYearId])

    const openModal = () => { 
        setTitle(''); setDescription(''); setModuleId(''); setFile(null); 
        setModalOpen(true) 
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!file) { setToast({ message: 'Veuillez sélectionner un fichier.', type: 'error' }); return }
        setUploading(true)
        const formData = new FormData()
        formData.append('title', title)
        formData.append('description', description)
        formData.append('module_id', moduleId)
        formData.append('file', file)
        try {
            await api.post('/documents', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
            setModalOpen(false)
            setToast({ message: 'Document pédagogique ajouté avec succès.', type: 'success' })
            fetchDocuments()
        } catch (err) {
            setToast({ message: err.response?.data?.message || 'Erreur lors de l\'upload du document.', type: 'error' })
        } finally { setUploading(false) }
    }

    const handleDelete = async (id) => {
        if (!confirm('Voulez-vous vraiment supprimer ce document ?')) return
        await api.delete(`/documents/${id}`)
        setToast({ message: 'Document supprimé.', type: 'success' })
        fetchDocuments()
    }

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
            setToast({ message: 'Erreur lors du téléchargement.', type: 'error' })
        }
    }

    return (
        <div className="space-y-6">
            {toast && <Toast {...toast} onClose={() => setToast(null)} />}

            <div className="page-header">
                <div>
                    <h1 className="page-title">Documents pédagogiques</h1>
                    <p className="page-subtitle">Gérez et partagez vos supports de cours</p>
                </div>
                {filterYearId && (
                    <button className="btn-primary flex items-center gap-2" onClick={openModal}>
                        <PlusIcon className="w-4 h-4" /> Ajouter un document
                    </button>
                )}
            </div>

            <div className="card">
                <p className="text-xs font-semibold text-academic-500 uppercase tracking-wider mb-3">Contexte académique</p>
                <HierarchySelector value={filterYearId} onChange={setFilterYearId} />
            </div>

            {!filterYearId ? (
                <div className="card">
                    <div className="empty-state">
                        <div className="empty-state-icon"><DocumentTextIcon className="w-6 h-6" /></div>
                        <p className="empty-state-title">Aucune classe sélectionnée</p>
                        <p className="empty-state-desc">Veuillez choisir un contexte académique pour gérer les documents.</p>
                    </div>
                </div>
            ) : (
                <div className="space-y-4">
                    <div className="card-sm">
                        <div className="flex items-center gap-3">
                            <MagnifyingGlassIcon className="w-4 h-4 text-academic-400 shrink-0" />
                            <input 
                                className="flex-1 text-sm outline-none bg-transparent text-academic-700 placeholder-academic-400" 
                                placeholder="Rechercher un document par titre..."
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
                                        {['Document', 'Module', 'Détails', 'Actions'].map(h => <th key={h}>{h}</th>)}
                                    </tr>
                                </thead>
                                <tbody>
                                    {loading ? (
                                        <tr><td colSpan={4} className="py-12">
                                            <div className="flex justify-center"><div className="spinner" /></div>
                                        </td></tr>
                                    ) : documents.length === 0 ? (
                                        <tr>
                                            <td colSpan={4} className="py-12">
                                                <div className="empty-state">
                                                    <div className="empty-state-icon"><DocumentTextIcon className="w-6 h-6" /></div>
                                                    <p className="empty-state-title">Aucun document trouvé</p>
                                                    <p className="empty-state-desc">Vous n'avez pas encore partagé de documents pour cette classe.</p>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : documents.map(d => (
                                        <tr key={d.id}>
                                            <td>
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-xl bg-navy-50 flex items-center justify-center text-navy-600 shrink-0">
                                                        <DocumentTextIcon className="w-5 h-5" />
                                                    </div>
                                                    <div>
                                                        <div className="font-semibold text-academic-800">{d.title}</div>
                                                        {d.description && <div className="text-xs text-academic-500 mt-0.5 max-w-sm truncate">{d.description}</div>}
                                                    </div>
                                                </div>
                                            </td>
                                            <td><span className="badge badge-slate">{d.module?.title}</span></td>
                                            <td>
                                                <div className="text-xs font-semibold text-academic-600">
                                                    {d.file_type?.split('/').pop()?.toUpperCase() || 'PDF'}
                                                </div>
                                                <div className="text-xs text-academic-400 mt-0.5">
                                                    {new Date(d.created_at).toLocaleDateString('fr-FR')}
                                                </div>
                                            </td>
                                            <td>
                                                <div className="flex items-center gap-1.5">
                                                    <button 
                                                        className="p-1.5 rounded-lg hover:bg-navy-50 text-academic-400 hover:text-navy-700 transition-colors" 
                                                        onClick={() => handleDownload(d.id, d.file_name)} 
                                                        title="Télécharger"
                                                    >
                                                        <ArrowDownTrayIcon className="w-4 h-4" />
                                                    </button>
                                                    <button 
                                                        className="p-1.5 rounded-lg hover:bg-red-50 text-academic-400 hover:text-red-600 transition-colors" 
                                                        onClick={() => handleDelete(d.id)} 
                                                        title="Supprimer"
                                                    >
                                                        <TrashIcon className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            <Modal title="Ajouter un document" open={modalOpen} onClose={() => !uploading && setModalOpen(false)}>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="field-label">Titre du document</label>
                        <input className="input-field" value={title} onChange={e => setTitle(e.target.value)} required />
                    </div>
                    <div>
                        <label className="field-label">Associer à un module</label>
                        <select className="input-field" value={moduleId} onChange={e => setModuleId(e.target.value)} required>
                            <option value="">— Sélectionner un module</option>
                            {modules.map(m => <option key={m.id} value={m.id}>{m.title}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="field-label">Description (optionnelle)</label>
                        <textarea className="input-field min-h-[80px]" value={description} onChange={e => setDescription(e.target.value)} placeholder="Ajoutez un contexte pédagogique..." />
                    </div>
                    <div>
                        <label className="field-label">Fichier pédagogique</label>
                        <div className="border border-academic-200 border-dashed rounded-xl p-4 text-center hover:bg-academic-50 transition-colors">
                            <input 
                                type="file" 
                                id="file-upload" 
                                className="hidden" 
                                onChange={e => setFile(e.target.files[0])} 
                                required 
                            />
                            <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center gap-2">
                                <ArrowDownTrayIcon className="w-6 h-6 text-academic-400" />
                                <span className="text-sm font-medium text-navy-700">Choisir un fichier</span>
                                {file ? (
                                    <span className="text-xs text-academic-500">{file.name}</span>
                                ) : (
                                    <span className="text-xs text-academic-400">PDF, PPTX, DOCX, ZIP (Max 10MB)</span>
                                )}
                            </label>
                        </div>
                    </div>
                    <div className="flex gap-3 pt-2 border-t border-academic-100">
                        <button type="button" className="btn-secondary flex-1" onClick={() => setModalOpen(false)} disabled={uploading}>Annuler</button>
                        <button type="submit" className="btn-primary flex-1" disabled={uploading}>
                            {uploading ? 'Upload en cours...' : 'Publier le document'}
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    )
}
