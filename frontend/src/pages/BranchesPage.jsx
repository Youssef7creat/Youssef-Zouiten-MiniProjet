import { useEffect, useState, useCallback } from 'react'
import api from '../services/api'
import Modal from '../components/Modal'
import Toast from '../components/Toast'
import { PlusIcon, PencilIcon, TrashIcon, MagnifyingGlassIcon, Square3Stack3DIcon } from '@heroicons/react/24/outline'

const Field = ({ name, label, type = 'text', required = false, value, onChange, error }) => (
    <div>
        <label className="field-label">{label}</label>
        <input type={type} name={name} value={value} onChange={onChange}
            className="input-field" required={required} />
        {error && <p className="field-error">{error[0]}</p>}
    </div>
)

function BranchForm({ branch, departments, onSave, onClose }) {
    const isEdit = !!branch
    const [form, setForm] = useState({
        name:          branch?.name          || '',
        code:          branch?.code          || '',
        department_id: branch?.department_id || (departments.length > 0 ? departments[0].id : ''),
    })
    const [loading, setLoading] = useState(false)
    const [errors,  setErrors]  = useState({})

    const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        setErrors({})
        try {
            if (isEdit) await api.put(`/branches/${branch.id}`, form)
            else        await api.post('/branches', form)
            onSave()
        } catch (err) {
            if (err.response?.data?.errors) setErrors(err.response.data.errors)
        } finally {
            setLoading(false)
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <Field name="name"  label="Nom de la branche" required value={form.name} onChange={handleChange} error={errors.name} />
            <Field name="code"  label="Code" value={form.code} onChange={handleChange} error={errors.code} />
            
            <div>
                <label className="field-label">Département parent</label>
                <select 
                    name="department_id" 
                    value={form.department_id} 
                    onChange={handleChange}
                    className="input-field"
                    required
                >
                    <option value="">Sélectionner un département</option>
                    {departments.map(d => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                </select>
                {errors.department_id && <p className="field-error">{errors.department_id[0]}</p>}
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

export default function BranchesPage() {
    const [branches,    setBranches]    = useState([])
    const [departments, setDepartments] = useState([])
    const [loading,     setLoading]     = useState(true)
    const [search,      setSearch]      = useState('')
    const [modalOpen,   setModalOpen]   = useState(false)
    const [editBranch,  setEditBranch]  = useState(null)
    const [toast,       setToast]       = useState(null)

    const fetchData = useCallback(async () => {
        setLoading(true)
        try {
            const [branchesRes, deptsRes] = await Promise.all([
                api.get('/branches'),
                api.get('/departments')
            ])
            setBranches(branchesRes.data)
            setDepartments(deptsRes.data)
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => { fetchData() }, [fetchData])

    const handleDelete = async (id) => {
        if (!confirm('Attention : La suppression d\'une branche entraînera la suppression de tous les niveaux académiques associés. Continuer ?')) return
        try {
            await api.delete(`/branches/${id}`)
            setToast({ message: 'Branche supprimée avec succès.', type: 'success' })
            fetchData()
        } catch (err) {
            setToast({ message: 'Erreur lors de la suppression.', type: 'error' })
        }
    }

    const openAdd  = () => { setEditBranch(null); setModalOpen(true) }
    const openEdit = (b) => { setEditBranch(b);   setModalOpen(true) }
    const closeModal = () => { setModalOpen(false); setEditBranch(null) }
    const handleSave = () => {
        closeModal()
        setToast({ message: 'Branche enregistrée avec succès.', type: 'success' })
        fetchData()
    }

    const filtered = branches.filter(b => 
        b.name.toLowerCase().includes(search.toLowerCase()) || 
        b.code?.toLowerCase().includes(search.toLowerCase()) ||
        b.department?.name.toLowerCase().includes(search.toLowerCase())
    )

    return (
        <div className="space-y-6">
            {toast && <Toast {...toast} onClose={() => setToast(null)} />}

            <div className="page-header">
                <div>
                    <h1 className="page-title">Branches</h1>
                    <p className="page-subtitle">Gestion des filières d'études — {branches.length} branche(s)</p>
                </div>
                <button className="btn-primary flex items-center gap-2" onClick={openAdd} disabled={departments.length === 0}>
                    <PlusIcon className="w-4 h-4" /> Ajouter une branche
                </button>
            </div>

            {departments.length === 0 && !loading && (
                <div className="card bg-amber-50 border-amber-200">
                    <p className="text-amber-700 text-sm">
                        <strong>Note :</strong> Vous devez d'abord créer un département avant de pouvoir ajouter des branches.
                    </p>
                </div>
            )}

            <div className="card-sm">
                <div className="flex items-center gap-3">
                    <MagnifyingGlassIcon className="w-4 h-4 text-academic-400 shrink-0" />
                    <input
                        className="flex-1 text-sm outline-none bg-transparent text-academic-700 placeholder-academic-400"
                        placeholder="Rechercher par nom, code ou département..."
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
                                <th>Branche</th>
                                <th>Code</th>
                                <th>Département</th>
                                <th>Niveaux associés</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan={5} className="text-center py-12"><div className="spinner mx-auto" /></td></tr>
                            ) : filtered.length === 0 ? (
                                <tr><td colSpan={5} className="py-12">
                                    <div className="empty-state">
                                        <div className="empty-state-icon"><Square3Stack3DIcon className="w-6 h-6" /></div>
                                        <p className="empty-state-title">Aucune branche trouvée</p>
                                    </div>
                                </td></tr>
                            ) : filtered.map(b => (
                                <tr key={b.id}>
                                    <td><div className="font-semibold text-academic-800">{b.name}</div></td>
                                    <td><span className="badge badge-slate">{b.code || '—'}</span></td>
                                    <td><span className="badge badge-blue">{b.department?.name}</span></td>
                                    <td><span className="text-academic-600 font-medium">{b.academic_levels?.length || 0}</span></td>
                                    <td>
                                        <div className="flex items-center gap-1.5">
                                            <button className="p-1.5 rounded-lg hover:bg-navy-50 text-academic-400 hover:text-navy-700 transition-colors" onClick={() => openEdit(b)}>
                                                <PencilIcon className="w-4 h-4" />
                                            </button>
                                            <button className="p-1.5 rounded-lg hover:bg-red-50 text-academic-400 hover:text-red-600 transition-colors" onClick={() => handleDelete(b.id)}>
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

            <Modal title={editBranch ? 'Modifier la branche' : 'Ajouter une branche'} open={modalOpen} onClose={closeModal}>
                <BranchForm branch={editBranch} departments={departments} onSave={handleSave} onClose={closeModal} />
            </Modal>
        </div>
    )
}
