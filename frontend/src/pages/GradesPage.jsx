import { useEffect, useState, useCallback } from 'react'
import api from '../services/api'
import Modal from '../components/Modal'
import Toast from '../components/Toast'
import HierarchySelector from '../components/HierarchySelector'
import { PlusIcon, PencilIcon, TrashIcon, ChartBarIcon } from '@heroicons/react/24/outline'
import { useAuth } from '../contexts/AuthContext'

const SEMESTERS  = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6']
const EXAM_TYPES = ['CC', 'Examen', 'TP', 'Projet', 'Rattrapage']

export default function GradesPage() {
    const { user, profile } = useAuth()
    const isAdmin   = user?.role === 'admin'
    const isTeacher = user?.role === 'teacher'
    const isStudent = user?.role === 'student'

    const [grades,        setGrades]        = useState([])
    const [students,      setStudents]      = useState([])
    const [modules,       setModules]       = useState([])
    const [filterYearId,  setFilterYearId]  = useState('')
    const [filterStudent, setFilterStudent] = useState('')
    const [loading,       setLoading]       = useState(false)
    const [modalOpen,     setModalOpen]     = useState(false)
    const [editGrade,     setEditGrade]     = useState(null)
    const [toast,         setToast]         = useState(null)
    const [average,       setAverage]       = useState(null)
    const [form, setForm] = useState({ student_id: '', module_id: '', exam_type: 'CC', grade: '', semester: 'S1' })

    useEffect(() => {
        if (isStudent && profile) {
            setFilterStudent(profile.id)
            setFilterYearId(profile.academic_year_id)
        }
    }, [isStudent, profile])

    const fetchGrades = useCallback(() => {
        if (!filterYearId && !isStudent) { setGrades([]); return }
        setLoading(true)
        const params = { academic_year_id: filterYearId }
        if (filterStudent) params.student_id = filterStudent
        api.get('/grades', { params })
            .then(res => setGrades(res.data.data || res.data))
            .finally(() => setLoading(false))
    }, [filterYearId, filterStudent, isStudent])

    useEffect(() => { fetchGrades() }, [fetchGrades])

    useEffect(() => {
        if (!filterYearId) { setStudents([]); setModules([]); return }
        api.get('/students', { params: { academic_year_id: filterYearId } }).then(r => setStudents(r.data.data || r.data))
        api.get('/modules',  { params: { academic_year_id: filterYearId } }).then(r => setModules(r.data.data || r.data))
    }, [filterYearId])

    useEffect(() => {
        if (filterStudent) {
            api.get(`/grades/student/${filterStudent}/average`).then(r => setAverage(r.data))
        } else setAverage(null)
    }, [filterStudent])

    const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

    const openModal = (g = null) => {
        setEditGrade(g)
        setForm(g
            ? { student_id: g.student_id, module_id: g.module_id, exam_type: g.exam_type, grade: g.grade, semester: g.semester }
            : { student_id: filterStudent || '', module_id: '', exam_type: 'CC', grade: '', semester: 'S1' }
        )
        setModalOpen(true)
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        try {
            if (editGrade) await api.put(`/grades/${editGrade.id}`, form)
            else           await api.post('/grades', form)
            setModalOpen(false)
            setToast({ message: 'Note enregistrée avec succès.', type: 'success' })
            fetchGrades()
        } catch {
            setToast({ message: "Erreur lors de l'enregistrement.", type: 'error' })
        }
    }

    const handleDelete = async (id) => {
        if (!confirm('Supprimer cette note ?')) return
        await api.delete(`/grades/${id}`)
        setToast({ message: 'Note supprimée.', type: 'success' })
        fetchGrades()
    }

    const cols = [!isStudent && 'Étudiant', 'Module', 'Type', 'Note', 'Semestre', (isAdmin || isTeacher) && 'Actions'].filter(Boolean)

    return (
        <div className="space-y-6">
            {toast && <Toast {...toast} onClose={() => setToast(null)} />}

            <div className="page-header">
                <div>
                    <h1 className="page-title">Notes</h1>
                    <p className="page-subtitle">Gestion des évaluations et résultats académiques</p>
                </div>
                {(isAdmin || isTeacher) && filterYearId && (
                    <button className="btn-primary flex items-center gap-2" onClick={() => openModal()}>
                        <PlusIcon className="w-4 h-4" /> Ajouter une note
                    </button>
                )}
            </div>

            {(isAdmin || isTeacher) && (
                <div className="card">
                    <p className="text-xs font-semibold text-academic-500 uppercase tracking-wider mb-3">Contexte académique</p>
                    <HierarchySelector value={filterYearId} onChange={id => { setFilterYearId(id); setFilterStudent(''); setAverage(null) }} />
                </div>
            )}

            {!filterYearId && !isStudent ? (
                <div className="card">
                    <div className="empty-state">
                        <div className="empty-state-icon"><ChartBarIcon className="w-6 h-6" /></div>
                        <p className="empty-state-title">Aucune classe sélectionnée</p>
                        <p className="empty-state-desc">Sélectionnez un contexte académique pour afficher les notes.</p>
                    </div>
                </div>
            ) : (
                <div className="space-y-4">
                    {(isAdmin || isTeacher) && (
                        <div className="card-sm flex items-center gap-3 flex-wrap">
                            <label className="text-sm font-medium text-academic-600 shrink-0">Filtrer par étudiant :</label>
                            <select className="input-field !w-auto flex-1 min-w-48" value={filterStudent} onChange={e => setFilterStudent(e.target.value)}>
                                <option value="">— Tous les étudiants</option>
                                {students.map(s => <option key={s.id} value={s.id}>{s.first_name} {s.last_name} ({s.matricule})</option>)}
                            </select>
                        </div>
                    )}

                    {average && filterStudent && (
                        <div className="bg-white rounded-xl border-l-4 border-l-navy-700 border border-academic-100 shadow-card p-5">
                            <div className="flex items-center justify-between flex-wrap gap-4">
                                <div>
                                    <p className="font-bold text-academic-900">{average.student?.first_name} {average.student?.last_name}</p>
                                    <p className="text-xs text-academic-500">{average.student?.matricule}</p>
                                </div>
                                <div className="text-right">
                                    <div className={`text-3xl font-bold ${(average.general_average ?? 0) >= 10 ? 'text-emerald-600' : 'text-red-600'}`}>
                                        {average.general_average ?? 'N/A'}<span className="text-sm font-normal text-academic-400">/20</span>
                                    </div>
                                    <p className="text-xs text-academic-500">Moyenne générale</p>
                                </div>
                            </div>
                        </div>
                    )}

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
                                    ) : grades.length === 0 ? (
                                        <tr><td colSpan={cols.length} className="py-12">
                                            <div className="empty-state">
                                                <div className="empty-state-icon"><ChartBarIcon className="w-6 h-6" /></div>
                                                <p className="empty-state-title">Aucune note trouvée</p>
                                            </div>
                                        </td></tr>
                                    ) : grades.map(g => (
                                        <tr key={g.id}>
                                            {!isStudent && <td className="font-semibold text-academic-800">{g.student?.first_name} {g.student?.last_name}</td>}
                                            <td className="text-academic-600">{g.module?.title}</td>
                                            <td><span className="badge badge-slate">{g.exam_type}</span></td>
                                            <td>
                                                <span className={`font-bold text-base ${g.grade >= 10 ? 'text-emerald-600' : 'text-red-600'}`}>
                                                    {g.grade}<span className="text-xs font-normal text-academic-400">/20</span>
                                                </span>
                                            </td>
                                            <td><span className="badge badge-navy">{g.semester}</span></td>
                                            {(isAdmin || isTeacher) && (
                                                <td>
                                                    <div className="flex items-center gap-1.5">
                                                        <button className="p-1.5 rounded-lg hover:bg-navy-50 text-academic-400 hover:text-navy-700 transition-colors" onClick={() => openModal(g)}>
                                                            <PencilIcon className="w-4 h-4" />
                                                        </button>
                                                        <button className="p-1.5 rounded-lg hover:bg-red-50 text-academic-400 hover:text-red-600 transition-colors" onClick={() => handleDelete(g.id)}>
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

            <Modal title={editGrade ? 'Modifier la note' : 'Ajouter une note'} open={modalOpen} onClose={() => setModalOpen(false)}>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="field-label">Étudiant</label>
                        <select className="input-field" value={form.student_id} onChange={e => set('student_id', e.target.value)} required>
                            <option value="">— Sélectionner</option>
                            {students.map(s => <option key={s.id} value={s.id}>{s.first_name} {s.last_name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="field-label">Module</label>
                        <select className="input-field" value={form.module_id} onChange={e => set('module_id', e.target.value)} required>
                            <option value="">— Sélectionner</option>
                            {modules.map(m => <option key={m.id} value={m.id}>{m.title} ({m.code})</option>)}
                        </select>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="field-label">Type d'évaluation</label>
                            <select className="input-field" value={form.exam_type} onChange={e => set('exam_type', e.target.value)}>
                                {EXAM_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="field-label">Note (/20)</label>
                            <input type="number" min="0" max="20" step="0.25" className="input-field" value={form.grade} onChange={e => set('grade', e.target.value)} required />
                        </div>
                    </div>
                    <div>
                        <label className="field-label">Semestre</label>
                        <select className="input-field" value={form.semester} onChange={e => set('semester', e.target.value)}>
                            {SEMESTERS.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>
                    <div className="flex gap-3 pt-2 border-t border-academic-100">
                        <button type="button" className="btn-secondary flex-1" onClick={() => setModalOpen(false)}>Annuler</button>
                        <button type="submit" className="btn-primary flex-1">{editGrade ? 'Modifier' : 'Ajouter'}</button>
                    </div>
                </form>
            </Modal>
        </div>
    )
}
