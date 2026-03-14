import { useEffect, useState, useCallback } from 'react'
import api from '../services/api'
import Modal from '../components/Modal'
import Toast from '../components/Toast'
import { PlusIcon, PencilIcon, TrashIcon, MagnifyingGlassIcon, UsersIcon } from '@heroicons/react/24/outline'

const Field = ({ name, label, type = 'text', required = false, value, onChange, error }) => (
    <div>
        <label className="field-label">{label}</label>
        <input type={type} name={name} value={value} onChange={onChange}
            className="input-field" required={required} />
        {error && <p className="field-error">{error[0]}</p>}
    </div>
)

function TeacherForm({ teacher, onSave, onClose }) {
    const isEdit = !!teacher
    const [form, setForm] = useState({
        first_name: teacher?.first_name || '',
        last_name:  teacher?.last_name  || '',
        email:      teacher?.user?.email || '',
        password:   '',
        specialty:  teacher?.specialty  || '',
        phone:      teacher?.phone      || '',
        department_id: teacher?.department_id || '',
    })
    const [loading, setLoading] = useState(false)
    const [errors,  setErrors]  = useState({})

    const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        setErrors({})
        try {
            if (isEdit) await api.put(`/teachers/${teacher.id}`, form)
            else        await api.post('/teachers', form)
            onSave()
        } catch (err) {
            if (err.response?.data?.errors) setErrors(err.response.data.errors)
        } finally {
            setLoading(false)
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
                <Field name="first_name" label="Prénom" required value={form.first_name} onChange={handleChange} error={errors.first_name} />
                <Field name="last_name"  label="Nom"    required value={form.last_name} onChange={handleChange} error={errors.last_name} />
            </div>
            <Field name="email"     label="Adresse e-mail"  type="email"    required value={form.email} onChange={handleChange} error={errors.email} />
            {!isEdit && <Field name="password" label="Mot de passe" type="password" required value={form.password} onChange={handleChange} error={errors.password} />}
            <Field name="specialty" label="Spécialité" required value={form.specialty} onChange={handleChange} error={errors.specialty} />
            <div>
                <label className="field-label">Département</label>
                <select name="department_id" value={form.department_id} onChange={handleChange} className="input-field">
                    <option value="">Sélectionner un département</option>
                    {onSave.departments?.map(d => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                </select>
                {errors.department_id && <p className="field-error">{errors.department_id[0]}</p>}
            </div>
            <Field name="phone"     label="Téléphone" value={form.phone} onChange={handleChange} error={errors.phone} />
            <div className="flex gap-3 pt-2 border-t border-academic-100">
                <button type="button" className="btn-secondary flex-1" onClick={onClose}>Annuler</button>
                <button type="submit" disabled={loading} className="btn-primary flex-1">
                    {loading ? 'Enregistrement...' : isEdit ? 'Modifier' : 'Ajouter'}
                </button>
            </div>
        </form>
    )
}

export default function TeachersPage() {
    const [teachers,   setTeachers]   = useState([])
    const [loading,    setLoading]    = useState(true)
    const [search,     setSearch]     = useState('')
    const [modalOpen,  setModalOpen]  = useState(false)
    const [editTeacher,setEditTeacher]= useState(null)
    const [departments,setDepartments]= useState([])
    const [toast,      setToast]      = useState(null)

    const fetchData = useCallback(async () => {
        setLoading(true)
        try {
            const [teachersRes, deptsRes] = await Promise.all([
                api.get('/teachers', { params: search ? { search } : {} }),
                api.get('/departments')
            ])
            setTeachers(teachersRes.data.data || teachersRes.data)
            setDepartments(deptsRes.data)
        } finally {
            setLoading(false)
        }
    }, [search])

    useEffect(() => { fetchData() }, [fetchData])

    const handleDelete = async (id) => {
        if (!confirm('Confirmer la suppression de cet enseignant ?')) return
        await api.delete(`/teachers/${id}`)
        setToast({ message: 'Enseignant supprimé avec succès.', type: 'success' })
        fetchData()
    }

    const openAdd  = () => { setEditTeacher(null); setModalOpen(true) }
    const openEdit = (t) => { setEditTeacher(t);   setModalOpen(true) }
    const closeModal = () => { setModalOpen(false); setEditTeacher(null) }
    const handleSave = () => {
        closeModal()
        setToast({ message: 'Enseignant enregistré avec succès.', type: 'success' })
        fetchData()
    }

    return (
        <div className="space-y-6">
            {toast && <Toast {...toast} onClose={() => setToast(null)} />}

            {/* Header */}
            <div className="page-header">
                <div>
                    <h1 className="page-title">Enseignants</h1>
                    <p className="page-subtitle">Corps enseignant — {teachers.length} membre{teachers.length !== 1 ? 's' : ''}</p>
                </div>
                <button className="btn-primary flex items-center gap-2" onClick={openAdd}>
                    <PlusIcon className="w-4 h-4" /> Ajouter un enseignant
                </button>
            </div>

            {/* Search */}
            <div className="card-sm">
                <div className="flex items-center gap-3">
                    <MagnifyingGlassIcon className="w-4 h-4 text-academic-400 shrink-0" />
                    <input
                        className="flex-1 text-sm outline-none bg-transparent text-academic-700 placeholder-academic-400"
                        placeholder="Rechercher par nom ou spécialité..."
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
                                {['Enseignant', 'Email', 'Département', 'Spécialité', 'Téléphone', 'Actions'].map(h => (
                                    <th key={h}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan={5} className="text-center py-12 text-academic-400">
                                    <div className="flex justify-center"><div className="spinner" /></div>
                                </td></tr>
                            ) : teachers.length === 0 ? (
                                <tr><td colSpan={5} className="py-12">
                                    <div className="empty-state">
                                        <div className="empty-state-icon"><UsersIcon className="w-6 h-6" /></div>
                                        <p className="empty-state-title">Aucun enseignant</p>
                                        <p className="empty-state-desc">Ajoutez le premier membre du corps enseignant.</p>
                                    </div>
                                </td></tr>
                            ) : teachers.map(t => (
                                <tr key={t.id}>
                                    <td>
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 bg-sky-100 text-sky-700 rounded-full flex items-center justify-center font-bold text-sm shrink-0">
                                                {t.first_name?.[0]}
                                            </div>
                                            <span className="font-semibold text-academic-800">{t.first_name} {t.last_name}</span>
                                        </div>
                                    </td>
                                    <td className="text-academic-500">{t.user?.email}</td>
                                    <td><span className="badge badge-slate">{t.department?.name || '—'}</span></td>
                                    <td><span className="badge badge-blue">{t.specialty}</span></td>
                                    <td className="text-academic-500">{t.phone || '—'}</td>
                                    <td>
                                        <div className="flex items-center gap-1.5">
                                            <button
                                                className="p-1.5 rounded-lg hover:bg-navy-50 text-academic-400 hover:text-navy-700 transition-colors"
                                                onClick={() => openEdit(t)}
                                            >
                                                <PencilIcon className="w-4 h-4" />
                                            </button>
                                            <button
                                                className="p-1.5 rounded-lg hover:bg-red-50 text-academic-400 hover:text-red-600 transition-colors"
                                                onClick={() => handleDelete(t.id)}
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

            <Modal title={editTeacher ? 'Modifier l\'enseignant' : 'Ajouter un enseignant'} open={modalOpen} onClose={closeModal}>
                <TeacherForm teacher={editTeacher} onSave={Object.assign(handleSave, { departments })} onClose={closeModal} />
            </Modal>
        </div>
    )
}
