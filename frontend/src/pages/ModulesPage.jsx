import { useEffect, useState, useCallback } from 'react'
import api from '../services/api'
import Modal from '../components/Modal'
import Toast from '../components/Toast'
import HierarchySelector from '../components/HierarchySelector'
import { PlusIcon, PencilIcon, TrashIcon, MagnifyingGlassIcon, BookOpenIcon } from '@heroicons/react/24/outline'
import { useAuth } from '../contexts/AuthContext'

const SEMESTERS = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6']

function ModuleForm({ module: mod, filterYearId, teachers, onSave, onClose }) {
    const isEdit = !!mod
    const [form, setForm] = useState({
        title:            mod?.title           || '',
        code:             mod?.code            || '',
        coefficient:      mod?.coefficient     || 1,
        semester:         mod?.semester        || 'S1',
        teacher_id:       mod?.teacher_id      || '',
        academic_year_id: mod?.academic_year_id|| filterYearId || '',
    })
    const [loading, setLoading] = useState(false)

    const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        try {
            if (isEdit) await api.put(`/modules/${mod.id}`, form)
            else        await api.post('/modules', form)
            onSave()
        } catch { } finally { setLoading(false) }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="field-label">Titre du module</label>
                <input className="input-field" value={form.title} onChange={e => set('title', e.target.value)} required />
            </div>
            <div className="grid grid-cols-2 gap-3">
                <div>
                    <label className="field-label">Code</label>
                    <input className="input-field font-mono" value={form.code} onChange={e => set('code', e.target.value)} required />
                </div>
                <div>
                    <label className="field-label">Coefficient</label>
                    <input type="number" step="0.5" min="0.5" max="10" className="input-field" value={form.coefficient} onChange={e => set('coefficient', e.target.value)} required />
                </div>
            </div>
            <div>
                <label className="field-label">Semestre</label>
                <select className="input-field" value={form.semester} onChange={e => set('semester', e.target.value)}>
                    {SEMESTERS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
            </div>
            <div>
                <label className="field-label">Enseignant responsable</label>
                <select className="input-field" value={form.teacher_id} onChange={e => set('teacher_id', e.target.value)}>
                    <option value="">— Sélectionner un enseignant</option>
                    {teachers.map(t => <option key={t.id} value={t.id}>{t.first_name} {t.last_name}</option>)}
                </select>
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

export default function ModulesPage() {
    const { user, profile } = useAuth()
    const isAdmin   = user?.role === 'admin'
    const isStudent = user?.role === 'student'
    const [modules,      setModules]      = useState([])
    const [teachers,     setTeachers]     = useState([])
    const [loading,      setLoading]      = useState(false)
    const [search,       setSearch]       = useState('')
    const [filterYearId, setFilterYearId] = useState('')
    const [modalOpen,    setModalOpen]    = useState(false)
    const [editModule,   setEditModule]   = useState(null)
    const [toast,        setToast]        = useState(null)

    useEffect(() => {
        if (isStudent && profile) setFilterYearId(profile.academic_year_id)
    }, [isStudent, profile])

    const fetchModules = useCallback(() => {
        if (isAdmin && !filterYearId) { setModules([]); return }
        if (!isAdmin && !isStudent && !filterYearId) { setModules([]); return }
        setLoading(true)
        const params = {}
        if (filterYearId) params.academic_year_id = filterYearId
        if (search) params.search = search
        api.get('/modules', { params })
            .then(res => setModules(res.data.data || res.data))
            .finally(() => setLoading(false))
    }, [filterYearId, search, isAdmin, isStudent])

    useEffect(() => { fetchModules() }, [fetchModules])
    useEffect(() => {
        api.get('/teachers').then(r => setTeachers(r.data.data || r.data))
    }, [])

    const openModal  = (m = null) => { setEditModule(m); setModalOpen(true) }
    const closeModal = () => { setModalOpen(false); setEditModule(null) }
    const handleSave = () => {
        closeModal()
        setToast({ message: 'Module enregistré avec succès.', type: 'success' })
        fetchModules()
    }

    const handleDelete = async (id) => {
        if (!confirm('Supprimer ce module ?')) return
        await api.delete(`/modules/${id}`)
        setToast({ message: 'Module supprimé.', type: 'success' })
        fetchModules()
    }

    const getHierarchyLabel = (m) => {
        const ay = m.academic_year
        if (!ay) return '—'
        return [ay.academic_level?.branch?.name, ay.academic_level?.name, ay.name].filter(Boolean).join(' › ')
    }

    const cols = ['Module', 'Code', 'Semestre', 'Coef.', 'Enseignant', !isStudent && 'Branche › Niveau', isAdmin && 'Actions'].filter(Boolean)

    return (
        <div className="space-y-6">
            {toast && <Toast {...toast} onClose={() => setToast(null)} />}

            <div className="page-header">
                <div>
                    <h1 className="page-title">Modules</h1>
                    <p className="page-subtitle">Gestion des modules d'enseignement</p>
                </div>
                {isAdmin && filterYearId && (
                    <button className="btn-primary flex items-center gap-2" onClick={() => openModal()}>
                        <PlusIcon className="w-4 h-4" /> Ajouter un module
                    </button>
                )}
            </div>

            {isAdmin && (
                <div className="card">
                    <p className="text-xs font-semibold text-academic-500 uppercase tracking-wider mb-3">Contexte académique</p>
                    <HierarchySelector value={filterYearId} onChange={setFilterYearId} />
                </div>
            )}

            {isAdmin && !filterYearId ? (
                <div className="card">
                    <div className="empty-state">
                        <div className="empty-state-icon"><BookOpenIcon className="w-6 h-6" /></div>
                        <p className="empty-state-title">Aucune classe sélectionnée</p>
                        <p className="empty-state-desc">Choisissez un contexte académique pour afficher les modules.</p>
                    </div>
                </div>
            ) : (
                <div className="space-y-4">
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

                    <div className="card !p-0 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="table-academic">
                                <thead>
                                    <tr>{cols.map(h => <th key={h}>{h}</th>)}</tr>
                                </thead>
                                <tbody>
                                    {loading ? (
                                        <tr><td colSpan={cols.length} className="py-12">
                                            <div className="flex justify-center"><div className="spinner" /></div>
                                        </td></tr>
                                    ) : modules.length === 0 ? (
                                        <tr><td colSpan={cols.length} className="py-12">
                                            <div className="empty-state">
                                                <div className="empty-state-icon"><BookOpenIcon className="w-6 h-6" /></div>
                                                <p className="empty-state-title">Aucun module trouvé</p>
                                            </div>
                                        </td></tr>
                                    ) : modules.map(m => (
                                        <tr key={m.id}>
                                            <td className="font-semibold text-academic-800">{m.title}</td>
                                            <td><span className="font-mono text-xs text-academic-500 bg-academic-100 px-2 py-0.5 rounded">{m.code}</span></td>
                                            <td><span className="badge badge-navy">{m.semester}</span></td>
                                            <td className="text-academic-600 font-medium">{m.coefficient}</td>
                                            <td className="text-academic-500">{m.teacher ? `${m.teacher.first_name} ${m.teacher.last_name}` : '—'}</td>
                                            {!isStudent && <td className="text-academic-400 text-xs">{getHierarchyLabel(m)}</td>}
                                            {isAdmin && (
                                                <td>
                                                    <div className="flex items-center gap-1.5">
                                                        <button className="p-1.5 rounded-lg hover:bg-navy-50 text-academic-400 hover:text-navy-700 transition-colors" onClick={() => openModal(m)}>
                                                            <PencilIcon className="w-4 h-4" />
                                                        </button>
                                                        <button className="p-1.5 rounded-lg hover:bg-red-50 text-academic-400 hover:text-red-600 transition-colors" onClick={() => handleDelete(m.id)}>
                                                            <TrashIcon className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                </td>
                                            )}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            <Modal title={editModule ? 'Modifier le module' : 'Nouveau module'} open={modalOpen} onClose={closeModal}>
                <ModuleForm module={editModule} filterYearId={filterYearId} teachers={teachers} onSave={handleSave} onClose={closeModal} />
            </Modal>
        </div>
    )
}
