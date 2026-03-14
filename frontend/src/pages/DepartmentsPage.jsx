import { useEffect, useState, useCallback } from 'react'
import api from '../services/api'
import Modal from '../components/Modal'
import Toast from '../components/Toast'
import { PlusIcon, PencilIcon, TrashIcon, MagnifyingGlassIcon, BuildingOfficeIcon } from '@heroicons/react/24/outline'

const Field = ({ name, label, type = 'text', required = false, value, onChange, error }) => (
    <div>
        <label className="field-label">{label}</label>
        <input type={type} name={name} value={value} onChange={onChange}
            className="input-field" required={required} />
        {error && <p className="field-error">{error[0]}</p>}
    </div>
)

function DepartmentForm({ department, onSave, onClose }) {
    const isEdit = !!department
    const [form, setForm] = useState({
        name:        department?.name        || '',
        code:        department?.code        || '',
        description: department?.description || '',
    })
    const [loading, setLoading] = useState(false)
    const [errors,  setErrors]  = useState({})

    const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        setErrors({})
        try {
            if (isEdit) await api.put(`/departments/${department.id}`, form)
            else        await api.post('/departments', form)
            onSave()
        } catch (err) {
            if (err.response?.data?.errors) setErrors(err.response.data.errors)
        } finally {
            setLoading(false)
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <Field name="name"  label="Nom du département" required value={form.name} onChange={handleChange} error={errors.name} />
            <Field name="code"  label="Code" value={form.code} onChange={handleChange} error={errors.code} />
            <div>
                <label className="field-label">Description</label>
                <textarea 
                    name="description" 
                    value={form.description} 
                    onChange={handleChange}
                    className="input-field min-h-[100px]"
                />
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

export default function DepartmentsPage() {
    const [departments, setDepartments] = useState([])
    const [loading,     setLoading]     = useState(true)
    const [search,      setSearch]      = useState('')
    const [modalOpen,   setModalOpen]   = useState(false)
    const [editDept,    setEditDept]    = useState(null)
    const [toast,       setToast]       = useState(null)

    const fetchDepartments = useCallback(() => {
        setLoading(true)
        api.get('/departments')
            .then(res => setDepartments(res.data))
            .finally(() => setLoading(false))
    }, [])

    useEffect(() => { fetchDepartments() }, [fetchDepartments])

    const handleDelete = async (id) => {
        if (!confirm('Attention : La suppression d\'un département entraînera la suppression de toutes ses branches et de tous les niveaux associés. Continuer ?')) return
        try {
            await api.delete(`/departments/${id}`)
            setToast({ message: 'Département supprimé avec succès.', type: 'success' })
            fetchDepartments()
        } catch (err) {
            setToast({ message: 'Erreur lors de la suppression.', type: 'error' })
        }
    }

    const openAdd  = () => { setEditDept(null); setModalOpen(true) }
    const openEdit = (d) => { setEditDept(d);   setModalOpen(true) }
    const closeModal = () => { setModalOpen(false); setEditDept(null) }
    const handleSave = () => {
        closeModal()
        setToast({ message: 'Département enregistré avec succès.', type: 'success' })
        fetchDepartments()
    }

    const filtered = departments.filter(d => 
        d.name.toLowerCase().includes(search.toLowerCase()) || 
        d.code?.toLowerCase().includes(search.toLowerCase())
    )

    return (
        <div className="space-y-6">
            {toast && <Toast {...toast} onClose={() => setToast(null)} />}

            <div className="page-header">
                <div>
                    <h1 className="page-title">Départements</h1>
                    <p className="page-subtitle">Gestion des unités académiques — {departments.length} département(s)</p>
                </div>
                <button className="btn-primary flex items-center gap-2" onClick={openAdd}>
                    <PlusIcon className="w-4 h-4" /> Ajouter un département
                </button>
            </div>

            <div className="card-sm">
                <div className="flex items-center gap-3">
                    <MagnifyingGlassIcon className="w-4 h-4 text-academic-400 shrink-0" />
                    <input
                        className="flex-1 text-sm outline-none bg-transparent text-academic-700 placeholder-academic-400"
                        placeholder="Rechercher par nom ou code..."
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
                                <th>Département</th>
                                <th>Code</th>
                                <th>Nombre de branches</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan={4} className="text-center py-12"><div className="spinner mx-auto" /></td></tr>
                            ) : filtered.length === 0 ? (
                                <tr><td colSpan={4} className="py-12">
                                    <div className="empty-state">
                                        <div className="empty-state-icon"><BuildingOfficeIcon className="w-6 h-6" /></div>
                                        <p className="empty-state-title">Aucun département trouvé</p>
                                    </div>
                                </td></tr>
                            ) : filtered.map(d => (
                                <tr key={d.id}>
                                    <td>
                                        <div className="font-semibold text-academic-800">{d.name}</div>
                                        {d.description && <div className="text-xs text-academic-400 line-clamp-1">{d.description}</div>}
                                    </td>
                                    <td><span className="badge badge-slate">{d.code || '—'}</span></td>
                                    <td><span className="text-academic-600 font-medium">{d.branches?.length || 0}</span></td>
                                    <td>
                                        <div className="flex items-center gap-1.5">
                                            <button className="p-1.5 rounded-lg hover:bg-navy-50 text-academic-400 hover:text-navy-700 transition-colors" onClick={() => openEdit(d)}>
                                                <PencilIcon className="w-4 h-4" />
                                            </button>
                                            <button className="p-1.5 rounded-lg hover:bg-red-50 text-academic-400 hover:text-red-600 transition-colors" onClick={() => handleDelete(d.id)}>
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

            <Modal title={editDept ? 'Modifier le département' : 'Ajouter un département'} open={modalOpen} onClose={closeModal}>
                <DepartmentForm department={editDept} onSave={handleSave} onClose={closeModal} />
            </Modal>
        </div>
    )
}
