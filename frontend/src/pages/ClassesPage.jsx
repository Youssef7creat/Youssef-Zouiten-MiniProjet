import { useEffect, useState, useCallback } from 'react'
import api from '../services/api'
import Modal from '../components/Modal'
import Toast from '../components/Toast'
import HierarchySelector from '../components/HierarchySelector'
import { PlusIcon, PencilIcon, TrashIcon, AcademicCapIcon } from '@heroicons/react/24/outline'

const ALLOWED_YEARS = ['L1', 'L2', 'L3', 'M1', 'M2']

function ClassForm({ academicYear, levelId, onSave, onClose }) {
    const isEdit = !!academicYear
    const [form, setForm] = useState({ name: academicYear?.name || 'L1', academic_level_id: levelId })
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        setError(null)
        try {
            if (isEdit) await api.put(`/academic-years/${academicYear.id}`, form)
            else        await api.post('/academic-years', form)
            onSave()
        } catch (err) {
            setError(err.response?.data?.message || "Erreur lors de l'enregistrement.")
        } finally { setLoading(false) }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
                <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
                    {error}
                </div>
            )}
            <div>
                <label className="field-label">Nom de la classe</label>
                <select
                    value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    className="input-field"
                    required
                >
                    {ALLOWED_YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
                <p className="text-xs text-academic-400 mt-1.5">L1, L2, L3 pour Licence · M1, M2 pour Master</p>
            </div>
            <div className="flex gap-3 pt-2 border-t border-academic-100">
                <button type="button" className="btn-secondary flex-1" onClick={onClose}>Annuler</button>
                <button type="submit" disabled={loading} className="btn-primary flex-1">
                    {loading ? 'Enregistrement...' : isEdit ? 'Modifier' : 'Ajouter'}
                </button>
            </div>
        </form>
    )
}

export default function ClassesPage() {
    const [classes,       setClasses]       = useState([])
    const [loading,       setLoading]       = useState(false)
    const [filterLevelId, setFilterLevelId] = useState('')
    const [modalOpen,     setModalOpen]     = useState(false)
    const [editClass,     setEditClass]     = useState(null)
    const [toast,         setToast]         = useState(null)

    const fetchClasses = useCallback(() => {
        if (!filterLevelId) { setClasses([]); return }
        setLoading(true)
        api.get('/academic-years', { params: { academic_level_id: filterLevelId } })
            .then(res => setClasses(res.data))
            .finally(() => setLoading(false))
    }, [filterLevelId])

    useEffect(() => { fetchClasses() }, [fetchClasses])

    const handleDelete = async (id) => {
        if (!confirm('Supprimer cette classe ?')) return
        await api.delete(`/academic-years/${id}`)
        setToast({ message: 'Classe supprimée.', type: 'success' })
        fetchClasses()
    }

    const openModal  = (c = null) => { setEditClass(c); setModalOpen(true) }
    const closeModal = () => { setModalOpen(false); setEditClass(null) }
    const handleSave = () => {
        closeModal()
        setToast({ message: 'Classe enregistrée avec succès.', type: 'success' })
        fetchClasses()
    }

    return (
        <div className="space-y-6">
            {toast && <Toast {...toast} onClose={() => setToast(null)} />}

            <div className="page-header">
                <div>
                    <h1 className="page-title">Classes</h1>
                    <p className="page-subtitle">Gestion des classes et années académiques</p>
                </div>
                {filterLevelId && (
                    <button className="btn-primary flex items-center gap-2" onClick={() => openModal()}>
                        <PlusIcon className="w-4 h-4" /> Ajouter une classe
                    </button>
                )}
            </div>

            <div className="card">
                <p className="text-xs font-semibold text-academic-500 uppercase tracking-wider mb-3">Niveau académique</p>
                <HierarchySelector depth="level" value={filterLevelId} onChange={setFilterLevelId} />
            </div>

            {!filterLevelId ? (
                <div className="card">
                    <div className="empty-state">
                        <div className="empty-state-icon"><AcademicCapIcon className="w-6 h-6" /></div>
                        <p className="empty-state-title">Aucun niveau sélectionné</p>
                        <p className="empty-state-desc">Sélectionnez un département, une branche et un niveau pour afficher les classes.</p>
                    </div>
                </div>
            ) : loading ? (
                <div className="flex justify-center py-12"><div className="spinner" /></div>
            ) : classes.length === 0 ? (
                <div className="card">
                    <div className="empty-state">
                        <div className="empty-state-icon"><AcademicCapIcon className="w-6 h-6" /></div>
                        <p className="empty-state-title">Aucune classe créée</p>
                        <p className="empty-state-desc">Ajoutez la première classe pour ce niveau académique.</p>
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {classes.map(c => (
                        <div key={c.id} className="bg-white rounded-xl border border-academic-100 shadow-card hover:shadow-card-md transition-all duration-200 p-5">
                            <div className="flex items-start justify-between">
                                <div>
                                    <div className="flex items-center gap-3 mb-2">
                                        <div className="w-10 h-10 bg-navy-100 rounded-xl flex items-center justify-center">
                                            <span className="text-navy-700 font-bold text-sm">{c.name}</span>
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-academic-900">{c.name}</h3>
                                            <p className="text-xs text-academic-400">{c.academic_level?.name}</p>
                                        </div>
                                    </div>
                                    <span className="badge badge-navy text-xs">
                                        {c.academic_level?.branch?.name} · {c.academic_level?.branch?.department?.code}
                                    </span>
                                </div>
                                <div className="flex gap-1 shrink-0">
                                    <button className="p-1.5 rounded-lg hover:bg-navy-50 text-academic-400 hover:text-navy-700 transition-colors" onClick={() => openModal(c)}>
                                        <PencilIcon className="w-4 h-4" />
                                    </button>
                                    <button className="p-1.5 rounded-lg hover:bg-red-50 text-academic-400 hover:text-red-600 transition-colors" onClick={() => handleDelete(c.id)}>
                                        <TrashIcon className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <Modal title={editClass ? 'Modifier la classe' : 'Nouvelle classe'} open={modalOpen} onClose={closeModal}>
                <ClassForm academicYear={editClass} levelId={filterLevelId} onSave={handleSave} onClose={closeModal} />
            </Modal>
        </div>
    )
}
