import { useEffect, useState, useCallback } from 'react'
import api from '../services/api'
import Modal from '../components/Modal'
import Toast from '../components/Toast'
import HierarchySelector from '../components/HierarchySelector'
import { PlusIcon, TrashIcon, PencilIcon, CalendarIcon } from '@heroicons/react/24/outline'
import { useAuth } from '../contexts/AuthContext'

const DAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi']

const DAY_COLORS = {
    Lundi:    'bg-navy-700',
    Mardi:    'bg-navy-700',
    Mercredi: 'bg-navy-700',
    Jeudi:    'bg-navy-700',
    Vendredi: 'bg-navy-700',
    Samedi:   'bg-academic-600',
}

export default function SchedulePage() {
    const { user, profile } = useAuth()
    const isAdmin   = user?.role === 'admin'
    const isStudent = user?.role === 'student'
    const [schedules,    setSchedules]    = useState([])
    const [modules,      setModules]      = useState([])
    const [teachers,     setTeachers]     = useState([])
    const [filterYearId, setFilterYearId] = useState('')
    const [modalOpen,    setModalOpen]    = useState(false)
    const [editSchedule, setEditSchedule] = useState(null)
    const [toast,        setToast]        = useState(null)
    const [form, setForm] = useState({
        academic_year_id: '', module_id: '', teacher_id: '', room: '',
        day_of_week: 'Lundi', start_time: '08:00', end_time: '10:00'
    })

    useEffect(() => {
        if (isStudent && profile) setFilterYearId(profile.academic_year_id)
    }, [isStudent, profile])

    const fetchSchedules = useCallback(() => {
        if (isAdmin && !filterYearId) { setSchedules([]); return }
        const params = {}
        if (isAdmin || isStudent) params.academic_year_id = filterYearId
        api.get('/schedules', { params }).then(res => setSchedules(res.data))
    }, [filterYearId, isAdmin, isStudent])

    useEffect(() => { fetchSchedules() }, [fetchSchedules])
    useEffect(() => {
        api.get('/modules').then(r => setModules(r.data.data || r.data))
        api.get('/teachers').then(r => setTeachers(r.data.data || r.data))
    }, [])

    const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

    const openModal = (s = null) => {
        setEditSchedule(s)
        setForm(s
            ? { academic_year_id: s.academic_year_id, module_id: s.module_id, teacher_id: s.teacher_id, room: s.room, day_of_week: s.day_of_week, start_time: s.start_time?.slice(0, 5), end_time: s.end_time?.slice(0, 5) }
            : { academic_year_id: filterYearId, module_id: '', teacher_id: '', room: '', day_of_week: 'Lundi', start_time: '08:00', end_time: '10:00' }
        )
        setModalOpen(true)
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        try {
            if (editSchedule) await api.put(`/schedules/${editSchedule.id}`, form)
            else               await api.post('/schedules', form)
            setModalOpen(false)
            setToast({ message: 'Créneau enregistré.', type: 'success' })
            fetchSchedules()
        } catch (err) {
            setToast({ message: err.response?.data?.message || 'Erreur.', type: 'error' })
        }
    }

    const handleDelete = async (id) => {
        if (!confirm('Supprimer ce créneau ?')) return
        await api.delete(`/schedules/${id}`)
        setToast({ message: 'Créneau supprimé.', type: 'success' })
        fetchSchedules()
    }

    const getYearLabel = (s) => {
        const ay = s.academic_year
        if (!ay) return '—'
        return [ay.academic_level?.branch?.name, ay.academic_level?.name, ay.name].filter(Boolean).join(' › ')
    }

    const byDay = DAYS.reduce((acc, d) => ({ ...acc, [d]: schedules.filter(s => s.day_of_week === d) }), {})
    const hasAny = schedules.length > 0

    return (
        <div className="space-y-6">
            {toast && <Toast {...toast} onClose={() => setToast(null)} />}

            <div className="page-header">
                <div>
                    <h1 className="page-title">Emplois du temps</h1>
                    <p className="page-subtitle">Vue hebdomadaire des créneaux horaires</p>
                </div>
                {isAdmin && filterYearId && (
                    <button className="btn-primary flex items-center gap-2" onClick={() => openModal()}>
                        <PlusIcon className="w-4 h-4" /> Nouveau créneau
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
                        <div className="empty-state-icon"><CalendarIcon className="w-6 h-6" /></div>
                        <p className="empty-state-title">Aucune classe sélectionnée</p>
                        <p className="empty-state-desc">Choisissez un contexte académique pour afficher l'emploi du temps.</p>
                    </div>
                </div>
            ) : !hasAny ? (
                <div className="card">
                    <div className="empty-state">
                        <div className="empty-state-icon"><CalendarIcon className="w-6 h-6" /></div>
                        <p className="empty-state-title">Aucun créneau trouvé</p>
                        <p className="empty-state-desc">L'emploi du temps de cette classe est vide.</p>
                    </div>
                </div>
            ) : (
                <div className="space-y-4">
                    {DAYS.map(day => (
                        byDay[day]?.length > 0 && (
                            <div key={day} className="card !p-0 overflow-hidden">
                                <div className={`px-5 py-2.5 text-white text-sm font-semibold flex items-center gap-2 ${DAY_COLORS[day]}`}>
                                    <CalendarIcon className="w-4 h-4 opacity-70" />
                                    {day}
                                    <span className="ml-auto text-[11px] opacity-70 font-normal">{byDay[day].length} créneau{byDay[day].length > 1 ? 'x' : ''}</span>
                                </div>
                                <div className="divide-y divide-academic-50">
                                    {byDay[day].map(s => (
                                        <div key={s.id} className="flex items-center gap-4 px-5 py-3.5 hover:bg-academic-50 transition-colors">
                                            <div className="w-24 shrink-0 text-center">
                                                <div className="font-bold text-navy-700 text-sm">{s.start_time?.slice(0, 5)}</div>
                                                <div className="text-xs text-academic-400">{s.end_time?.slice(0, 5)}</div>
                                            </div>
                                            <div className="w-px h-8 bg-academic-200 shrink-0" />
                                            <div className="flex-1 min-w-0">
                                                <div className="font-semibold text-academic-800 text-sm">{s.module?.title}</div>
                                                <div className="text-xs text-academic-400 mt-0.5">
                                                    {s.teacher?.first_name} {s.teacher?.last_name}
                                                    {!isStudent && ` · ${getYearLabel(s)}`}
                                                </div>
                                            </div>
                                            <span className="badge badge-navy shrink-0">Salle {s.room}</span>
                                            {isAdmin && (
                                                <div className="flex items-center gap-1 shrink-0">
                                                    <button className="p-1.5 rounded-lg hover:bg-navy-50 text-academic-400 hover:text-navy-700 transition-colors" onClick={() => openModal(s)}>
                                                        <PencilIcon className="w-4 h-4" />
                                                    </button>
                                                    <button className="p-1.5 rounded-lg hover:bg-red-50 text-academic-400 hover:text-red-600 transition-colors" onClick={() => handleDelete(s.id)}>
                                                        <TrashIcon className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )
                    ))}
                </div>
            )}

            <Modal title={editSchedule ? 'Modifier le créneau' : 'Nouveau créneau'} open={modalOpen} onClose={() => setModalOpen(false)}>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="field-label">Module</label>
                        <select className="input-field" value={form.module_id} onChange={e => set('module_id', e.target.value)} required>
                            <option value="">— Sélectionner un module</option>
                            {modules.map(m => <option key={m.id} value={m.id}>{m.title}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="field-label">Enseignant</label>
                        <select className="input-field" value={form.teacher_id} onChange={e => set('teacher_id', e.target.value)} required>
                            <option value="">— Sélectionner un enseignant</option>
                            {teachers.map(t => <option key={t.id} value={t.id}>{t.first_name} {t.last_name}</option>)}
                        </select>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="field-label">Jour</label>
                            <select className="input-field" value={form.day_of_week} onChange={e => set('day_of_week', e.target.value)}>
                                {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="field-label">Salle</label>
                            <input className="input-field" value={form.room} onChange={e => set('room', e.target.value)} required />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="field-label">Heure de début</label>
                            <input type="time" className="input-field" value={form.start_time} onChange={e => set('start_time', e.target.value)} required />
                        </div>
                        <div>
                            <label className="field-label">Heure de fin</label>
                            <input type="time" className="input-field" value={form.end_time} onChange={e => set('end_time', e.target.value)} required />
                        </div>
                    </div>
                    <div className="flex gap-3 pt-2 border-t border-academic-100">
                        <button type="button" className="btn-secondary flex-1" onClick={() => setModalOpen(false)}>Annuler</button>
                        <button type="submit" className="btn-primary flex-1">{editSchedule ? 'Modifier' : 'Ajouter'}</button>
                    </div>
                </form>
            </Modal>
        </div>
    )
}
