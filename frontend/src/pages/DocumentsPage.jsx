import { useEffect, useState } from 'react'
import api from '../services/api'
import Modal from '../components/Modal'
import Toast from '../components/Toast'
import { PlusIcon, TrashIcon, ArrowDownTrayIcon, DocumentTextIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline'
import { useAuth } from '../contexts/AuthContext'
import HierarchySelector from '../components/HierarchySelector'

export default function DocumentsPage() {
    const { user, profile } = useAuth()
    const isAdmin = user?.role === 'admin'
    const isTeacher = user?.role === 'teacher'
    const isStudent = user?.role === 'student'
    
    const [documents, setDocuments] = useState([])
    const [modules, setModules] = useState([])
    const [loading, setLoading] = useState(false)
    const [filterYearId, setFilterYearId] = useState('')

    useEffect(() => {
        if (isStudent && profile) {
            setFilterYearId(profile.academic_year_id)
        }
    }, [isStudent, profile])
    const [search, setSearch] = useState('')
    const [modalOpen, setModalOpen] = useState(false)
    const [uploading, setUploading] = useState(false)
    const [toast, setToast] = useState(null)
    
    // Form state
    const [title, setTitle] = useState('')
    const [description, setDescription] = useState('')
    const [moduleId, setModuleId] = useState('')
    const [file, setFile] = useState(null)

    const fetchDocuments = () => {
        if (!filterYearId && !isStudent) {
            setDocuments([])
            return
        }
        setLoading(true)
        const params = { academic_year_id: filterYearId }
        if (search) params.search = search

        api.get('/documents', { params })
            .then(res => setDocuments(res.data.data || res.data))
            .catch(() => setToast({ message: 'Erreur lors du chargement des documents.', type: 'error' }))
            .finally(() => setLoading(false))
    }

    const fetchModules = () => {
        if (!filterYearId) return
        api.get('/modules', { params: { academic_year_id: filterYearId } })
            .then(res => setModules(res.data.data || res.data))
    }

    useEffect(() => {
        fetchDocuments()
        fetchModules()
    }, [filterYearId, search])

    const openModal = () => {
        setTitle('')
        setDescription('')
        setModuleId('')
        setFile(null)
        setModalOpen(true)
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!file) {
            setToast({ message: 'Veuillez sélectionner un fichier.', type: 'error' })
            return
        }

        setUploading(true)
        const formData = new FormData()
        formData.append('title', title)
        formData.append('description', description)
        formData.append('module_id', moduleId)
        formData.append('file', file)

        try {
            await api.post('/documents', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            })
            setModalOpen(false)
            setToast({ message: 'Document ajouté avec succès.', type: 'success' })
            fetchDocuments()
        } catch (err) {
            setToast({ message: err.response?.data?.message || 'Erreur lors de l’upload.', type: 'error' })
        } finally {
            setUploading(false)
        }
    }

    const handleDelete = async (id) => {
        if (!confirm('Voulez-vous vraiment supprimer ce document ?')) return
        try {
            await api.delete(`/documents/${id}`)
            setToast({ message: 'Document supprimé.', type: 'success' })
            fetchDocuments()
        } catch (err) {
            setToast({ message: 'Erreur lors de la suppression.', type: 'error' })
        }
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
        } catch (err) {
            setToast({ message: 'Erreur lors du téléchargement.', type: 'error' })
        }
    }

    // Helper to format file size
    const formatSize = (bytes) => {
        if (bytes === 0) return '0 B'
        const k = 1024
        const sizes = ['B', 'KB', 'MB', 'GB']
        const i = Math.floor(Math.log(bytes) / Math.log(k))
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
    }

    return (
        <div className="space-y-6">
            {toast && <Toast {...toast} onClose={() => setToast(null)} />}
            
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="page-title">Documents Pédagogiques</h1>
                    <p className="page-subtitle">Consultez et téléchargez les supports de cours</p>
                </div>
                {(isAdmin || isTeacher) && filterYearId && (
                    <button className="btn-primary flex items-center gap-2" onClick={openModal}>
                        <PlusIcon className="w-4 h-4" /> Uploader
                    </button>
                )}
            </div>

            {/* Context Filter */}
            {(isAdmin || isTeacher) && (
                <div className="card !py-4 space-y-3">
                    <p className="text-sm font-semibold text-slate-600 uppercase tracking-wide">1. Choisissez le contexte académique</p>
                    <HierarchySelector value={filterYearId} onChange={setFilterYearId} />
                </div>
            )}

            {/* Search (only if year selected) */}
            {filterYearId && (
                <div className="card !py-3">
                    <div className="flex items-center gap-2">
                        <MagnifyingGlassIcon className="w-4 h-4 text-slate-400" />
                        <input className="flex-1 text-sm outline-none" placeholder="Rechercher un document par titre..."
                            value={search} onChange={e => setSearch(e.target.value)} />
                    </div>
                </div>
            )}

            {!filterYearId && !isStudent ? (
                <div className="card py-12 text-center text-slate-500">
                    <p className="text-lg font-medium mb-1">Aucune classe sélectionnée</p>
                    <p className="text-sm">Veuillez choisir un département, une branche, un niveau et une année pour afficher les documents.</p>
                </div>
            ) : (
                <div className="card !p-0 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-slate-50 border-b border-slate-100">
                                <tr>
                                    <th className="px-4 py-3 text-left font-semibold text-slate-600 text-xs uppercase tracking-wide">Document</th>
                                    <th className="px-4 py-3 text-left font-semibold text-slate-600 text-xs uppercase tracking-wide">Module</th>
                                    <th className="px-4 py-3 text-left font-semibold text-slate-600 text-xs uppercase tracking-wide">Taille & Type</th>
                                    <th className="px-4 py-3 text-left font-semibold text-slate-600 text-xs uppercase tracking-wide text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {loading ? (
                                    <tr><td colSpan={4} className="py-8 text-center text-slate-400">Chargement...</td></tr>
                                ) : documents.length === 0 ? (
                                    <tr>
                                        <td colSpan={4} className="py-12 text-center">
                                            <DocumentTextIcon className="w-12 h-12 text-slate-200 mx-auto mb-3" />
                                            <p className="text-slate-500 font-medium">Aucun document disponible</p>
                                            {(isAdmin || isTeacher) && <p className="text-sm text-slate-400 mt-1">Ajoutez un support de cours pour cette classe.</p>}
                                        </td>
                                    </tr>
                                ) : documents.map(d => (
                                    <tr key={d.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-lg bg-primary-50 flex items-center justify-center text-primary-600 shrink-0">
                                                    <DocumentTextIcon className="w-5 h-5" />
                                                </div>
                                                <div>
                                                    <div className="font-bold text-slate-800">{d.title}</div>
                                                    {d.description && <div className="text-xs text-slate-500 truncate max-w-xs">{d.description}</div>}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="badge-blue">{d.module?.title} ({d.module?.code})</span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="text-xs text-slate-400">{d.file_type?.split('/').pop()?.toUpperCase() || 'PDF'}</div>
                                            <div className="text-[10px] text-slate-400">{new Date(d.created_at).toLocaleDateString('fr-FR')}</div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex justify-center gap-2">
                                                <button 
                                                    className="p-1.5 rounded-lg hover:bg-primary-50 text-primary-600" 
                                                    onClick={() => handleDownload(d.id, d.file_name)}
                                                    title="Télécharger"
                                                >
                                                    <ArrowDownTrayIcon className="w-5 h-5" />
                                                </button>
                                                {(isAdmin || (isTeacher && d.teacher_id === user?.teacher?.id)) && (
                                                    <button 
                                                        className="p-1.5 rounded-lg hover:bg-red-50 text-red-500" 
                                                        onClick={() => handleDelete(d.id)}
                                                        title="Supprimer"
                                                    >
                                                        <TrashIcon className="w-5 h-5" />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            <Modal title="Ajouter un document" open={modalOpen} onClose={() => !uploading && setModalOpen(false)}>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Titre du document *</label>
                        <input className="input-field" value={title} onChange={e => setTitle(e.target.value)} required placeholder="Ex: Support de cours Chapitre 1" />
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Module associé *</label>
                        <select className="input-field" value={moduleId} onChange={e => setModuleId(e.target.value)} required>
                            <option value="">Sélectionner un module</option>
                            {modules.map(m => <option key={m.id} value={m.id}>{m.title} ({m.code})</option>)}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Description (optionnelle)</label>
                        <textarea className="input-field min-h-[80px]" value={description} onChange={e => setDescription(e.target.value)} placeholder="Détails, instructions de lecture..." />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Fichier *</label>
                        <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-slate-300 border-dashed rounded-lg hover:border-primary-500 transition-colors relative bg-slate-50">
                            <div className="space-y-1 text-center">
                                <DocumentTextIcon className="mx-auto h-12 w-12 text-slate-400" />
                                <div className="flex text-sm text-slate-600 justify-center">
                                    <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-primary-600 hover:text-primary-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-primary-500 p-1">
                                        <span>Sélectionner un fichier</span>
                                        <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={e => setFile(e.target.files[0])} required />
                                    </label>
                                </div>
                                <p className="text-xs text-slate-500">
                                    {file ? file.name : "PDF, DOCX, PPT, max 20MB"}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="flex gap-3 pt-4 border-t border-slate-100">
                        <button type="button" className="btn-secondary flex-1" onClick={() => setModalOpen(false)} disabled={uploading}>Annuler</button>
                        <button type="submit" className="btn-primary flex-1 flex items-center justify-center gap-2" disabled={uploading}>
                            {uploading && <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />}
                            {uploading ? 'Envoi...' : 'Enregistrer'}
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    )
}
