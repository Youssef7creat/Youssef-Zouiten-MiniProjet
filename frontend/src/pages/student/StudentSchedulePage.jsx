import { useEffect, useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import api from '../../services/api'
import { CalendarIcon } from '@heroicons/react/24/outline'

const DAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi']

const DAY_COLORS = {
    Lundi:    'bg-navy-700',
    Mardi:    'bg-navy-700',
    Mercredi: 'bg-navy-700',
    Jeudi:    'bg-navy-700',
    Vendredi: 'bg-navy-700',
    Samedi:   'bg-academic-600',
}

export default function StudentSchedulePage() {
    const { profile } = useAuth()
    const [schedules, setSchedules] = useState([])
    const [loading, setLoading]     = useState(true)

    useEffect(() => {
        if (!profile?.academic_year_id) {
            setLoading(false)
            return
        }
        setLoading(true)
        api.get('/schedules', { params: { academic_year_id: profile.academic_year_id } })
            .then(res => setSchedules(res.data))
            .finally(() => setLoading(false))
    }, [profile?.academic_year_id])

    const byDay = DAYS.reduce((acc, d) => ({ ...acc, [d]: schedules.filter(s => s.day_of_week === d) }), {})
    const hasSchedule = schedules.length > 0

    return (
        <div className="space-y-6">
            <div className="page-header">
                <div>
                    <h1 className="page-title">Mon emploi du temps</h1>
                    <p className="page-subtitle">Votre planning hebdomadaire de cours</p>
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center py-12"><div className="spinner" /></div>
            ) : !hasSchedule ? (
                <div className="card">
                    <div className="empty-state">
                        <div className="empty-state-icon"><CalendarIcon className="w-6 h-6" /></div>
                        <p className="empty-state-title">Aucun créneau disponible</p>
                        <p className="empty-state-desc">L'emploi du temps de votre classe n'a pas encore été configuré par l'administration.</p>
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
                                    <span className="ml-auto text-[11px] opacity-70 font-normal">
                                        {byDay[day].length} créneau{byDay[day].length > 1 ? 'x' : ''}
                                    </span>
                                </div>
                                <div className="divide-y divide-academic-50">
                                    {byDay[day].map(s => (
                                        <div key={s.id} className="flex items-center gap-4 px-5 py-3.5 hover:bg-academic-50 transition-colors">
                                            <div className="w-24 shrink-0 text-center">
                                                <div className="font-bold text-navy-700 text-sm">{s.start_time?.slice(0, 5)}</div>
                                                <div className="text-[10px] text-academic-400 font-medium">→ {s.end_time?.slice(0, 5)}</div>
                                            </div>
                                            <div className="w-px h-10 bg-academic-200 shrink-0" />
                                            <div className="flex-1 min-w-0">
                                                <div className="font-semibold text-academic-800 text-sm">{s.module?.title}</div>
                                                <div className="text-xs text-academic-500 mt-0.5">
                                                    {s.teacher?.first_name} {s.teacher?.last_name}
                                                </div>
                                            </div>
                                            <div className="text-right shrink-0">
                                                <span className="badge badge-navy">Salle {s.room}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )
                    ))}
                </div>
            )}
        </div>
    )
}
