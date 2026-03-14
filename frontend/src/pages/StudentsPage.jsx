import { useEffect, useState, useCallback } from 'react'
import api from '../services/api'
import Modal from '../components/Modal'
import Toast from '../components/Toast'
import { PlusIcon, PencilIcon, TrashIcon, MagnifyingGlassIcon, UserGroupIcon } from '@heroicons/react/24/outline'
import { useAuth } from '../contexts/AuthContext'
import HierarchySelector from '../components/HierarchySelector'

const Field = ({ name, label, type = 'text', required = false, value, onChange, error }) => (
    <div>
        <label className="field-label">{label}</label>
        <input type={type} name={name} value={value} onChange={onChange}
            className="input-field" required={required} />
        {error && <p className="field-error">{error[0]}</p>}
    </div>
)

function StudentForm({ student, defaultYearId, onSave, onClose }) {
    const isEdit = !!student
    const [form, setForm] = useState({
        first_name:       student?.first_name         || '',
        last_name:        student?.last_name          || '',
        email:            student?.user?.email        || '',
        password:         '',
        matricule:        student?.matricule          || '',
        date_of_birth:    student?.date_of_birth?.slice(0, 10) || '',
        phone:            student?.phone              || '',
        address:          student?.address            || '',
        department_id:    student?.department_id      || '',
        branch_id:        student?.branch_id          || '',
        academic_year_id: student?.academic_year_id  || defaultYearId,
    })
    const [loading, setLoading] = useState(false)
    const [errors,  setErrors]  = useState({})

    const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        setErrors({})
        try {
            if (isEdit) await api.put(`/students/${student.id}`, form)
            else        await api.post('/students', form)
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
            <Field name="matricule" label="Matricule" required value={form.matricule} onChange={handleChange} error={errors.matricule} />
            <div className="grid grid-cols-2 gap-3">
                <Field name="date_of_birth" label="Date de naissance" type="date" value={form.date_of_birth} onChange={handleChange} error={errors.date_of_birth} />
                <Field name="phone"         label="Téléphone" value={form.phone} onChange={handleChange} error={errors.phone} />
            </div>
            <Field name="address" label="Adresse" value={form.address} onChange={handleChange} error={errors.address} />
            <div className="card-sm bg-academic-50/50">
                <p className="text-[10px] font-bold text-academic-400 uppercase tracking-widest mb-2">Hierarchie Académique</p>
                <HierarchySelector 
                    value={form.academic_year_id} 
                    onChange={id => setForm(f => ({ ...f, academic_year_id: id }))}
                    onFullSelect={data => setForm(f => ({ ...f, ...data }))}
                    required
                />
                {(errors.department_id || errors.branch_id || errors.academic_year_id) && (
                    <p className="field-error mt-2">Veuillez compléter toute la hiérarchie.</p>
                )}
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

export default function StudentsPage() {
    const { user } = useAuth()
    const isAdmin  = user?.role === 'admin'
    const [students,     setStudents]     = useState([])
    const [loading,      setLoading]      = useState(false)
    const [search,       setSearch]       = useState('')
    const [filterYearId, setFilterYearId] = useState('')
    const [modalOpen,    setModalOpen]    = useState(false)
    const [editStudent,  setEditStudent]  = useState(null)
    const [toast,        setToast]        = useState(null)

    const fetchStudents = useCallback(() => {
        if (!filterYearId) { setStudents([]); return }
        setLoading(true)
        const params = { academic_year_id: filterYearId }
        if (search) params.search = search
        api.get('/students', { params })
            .then(res => setStudents(res.data.data || res.data))
            .finally(() => setLoading(false))
    }, [filterYearId, search])

    useEffect(() => { fetchStudents() }, [fetchStudents])

    const handleDelete = async (id) => {
        if (!confirm('Confirmer la suppression de cet étudiant ?')) return
        await api.delete(`/students/${id}`)
        setToast({ message: 'Étudiant supprimé avec succès.', type: 'success' })
        fetchStudents()
    }

    const openModal  = (s = null) => { setEditStudent(s); setModalOpen(true) }
    const closeModal = () => { setModalOpen(false); setEditStudent(null) }
    const handleSave = () => {
        closeModal()
        setToast({ message: 'Étudiant enregistré avec succès.', type: 'success' })
        fetchStudents()
    }

    const getHierarchyLabel = (s) => {
        const ay = s.academic_year
        if (!ay) return '—'
        return [
            s.department?.name || ay.academic_level?.branch?.department?.name,
            s.branch?.name || ay.academic_level?.branch?.name,
            ay.academic_level?.name,
            ay.name,
        ].filter(Boolean).join(' › ')
    }

    const cols = ['Étudiant', 'Matricule', 'Email', 'Département › Niveau', 'Téléphone', isAdmin ? 'Actions' : null].filter(Boolean)

    return (
        <div className="space-y-6">
            {toast && <Toast {...toast} onClose={() => setToast(null)} />}

            {/* Header */}
            <div className="page-header">
                <div>
                    <h1 className="page-title">Étudiants</h1>
                    <p className="page-subtitle">Gestion de tous les étudiants inscrits</p>
                </div>
                {isAdmin && filterYearId && (
                    <button className="btn-primary flex items-center gap-2" onClick={() => openModal()}>
                        <PlusIcon className="w-4 h-4" /> Ajouter un étudiant
                    </button>
                )}
            </div>

            {/* Context selector */}
            <div className="card">
                <p className="text-xs font-semibold text-academic-500 uppercase tracking-wider mb-3">
                    Contexte académique
                </p>
                <HierarchySelector value={filterYearId} onChange={setFilterYearId} />
            </div>

            {/* Content */}
            {!filterYearId ? (
                <div className="card">
                    <div className="empty-state">
                        <div className="empty-state-icon"><UserGroupIcon className="w-6 h-6" /></div>
                        <p className="empty-state-title">Aucune classe sélectionnée</p>
                        <p className="empty-state-desc">Choisissez un département, branche, niveau et année pour afficher les étudiants.</p>
                    </div>
                </div>
            ) : (
                <div className="space-y-4">
                    {/* Search bar */}
                    <div className="card-sm">
                        <div className="flex items-center gap-3">
                            <MagnifyingGlassIcon className="w-4 h-4 text-academic-400 shrink-0" />
                            <input
                                className="flex-1 text-sm outline-none bg-transparent text-academic-700 placeholder-academic-400"
                                placeholder="Rechercher par nom ou matricule..."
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
                                        {cols.map(h => <th key={h}>{h}</th>)}
                                    </tr>
                                </thead>
                                <tbody>
                                    {loading ? (
                                        <tr><td colSpan={cols.length} className="py-12">
                                            <div className="flex justify-center"><div className="spinner" /></div>
                                        </td></tr>
                                    ) : students.length === 0 ? (
                                        <tr><td colSpan={cols.length} className="py-12">
                                            <div className="empty-state">
                                                <div className="empty-state-icon"><UserGroupIcon className="w-6 h-6" /></div>
                                                <p className="empty-state-title">Aucun étudiant dans cette classe</p>
                                            </div>
                                        </td></tr>
                                    ) : students.map(s => (
                                        <tr key={s.id}>
                                            <td>
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 bg-navy-100 text-navy-700 rounded-full flex items-center justify-center font-bold text-sm shrink-0">
                                                        {s.first_name?.[0]}
                                                    </div>
                                                    <span className="font-semibold text-academic-800">{s.first_name} {s.last_name}</span>
                                                </div>
                                            </td>
                                            <td><span className="font-mono text-xs text-academic-500">{s.matricule}</span></td>
                                            <td className="text-academic-500">{s.user?.email}</td>
                                            <td><span className="badge badge-navy text-xs">{getHierarchyLabel(s)}</span></td>
                                            <td className="text-academic-500">{s.phone || '—'}</td>
                                            {isAdmin && (
                                                <td>
                                                    <div className="flex items-center gap-1.5">
                                                        <button
                                                            className="p-1.5 rounded-lg hover:bg-navy-50 text-academic-400 hover:text-navy-700 transition-colors"
                                                            onClick={() => openModal(s)}
                                                        >
                                                            <PencilIcon className="w-4 h-4" />
                                                        </button>
                                                        <button
                                                            className="p-1.5 rounded-lg hover:bg-red-50 text-academic-400 hover:text-red-600 transition-colors"
                                                            onClick={() => handleDelete(s.id)}
                                                        >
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

            <Modal title={editStudent ? 'Modifier l\'étudiant' : 'Ajouter un étudiant'} open={modalOpen} onClose={closeModal}>
                <StudentForm student={editStudent} defaultYearId={filterYearId} onSave={handleSave} onClose={closeModal} />
            </Modal>
        </div>
    )
}
