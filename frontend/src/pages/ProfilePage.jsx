import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import api from '../services/api'
import Toast from '../components/Toast'
import { UserCircleIcon, KeyIcon, BuildingOffice2Icon } from '@heroicons/react/24/outline'

const roleLabel = { admin: 'Administrateur', teacher: 'Enseignant', student: 'Étudiant' }
const roleColor = {
    admin:   'bg-navy-100 text-navy-800',
    teacher: 'bg-sky-100 text-sky-800',
    student: 'bg-emerald-100 text-emerald-800',
}

function InfoRow({ label, value }) {
    return (
        <div className="flex items-center justify-between py-2.5 border-b border-academic-50 last:border-0">
            <span className="text-sm text-academic-500">{label}</span>
            <span className="text-sm font-semibold text-academic-800">{value || '—'}</span>
        </div>
    )
}

export default function ProfilePage() {
    const { user, profile, fetchProfile } = useAuth()
    const [form, setForm] = useState({
        name:                  user?.name  || '',
        email:                 user?.email || '',
        phone:                 profile?.phone || '',
        password:              '',
        password_confirmation: '',
    })
    const [loading, setLoading] = useState(false)
    const [toast,   setToast]   = useState(null)

    const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        const payload = { name: form.name, email: form.email, phone: form.phone }
        if (form.password) { payload.password = form.password; payload.password_confirmation = form.password_confirmation }
        try {
            await api.put('/profile', payload)
            await fetchProfile()
            setToast({ message: 'Profil mis à jour avec succès.', type: 'success' })
            setForm(f => ({ ...f, password: '', password_confirmation: '' }))
        } catch (err) {
            setToast({ message: err.response?.data?.message || 'Erreur lors de la mise à jour.', type: 'error' })
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="space-y-6 max-w-2xl">
            {toast && <Toast {...toast} onClose={() => setToast(null)} />}

            <div>
                <h1 className="page-title">Mon profil</h1>
                <p className="page-subtitle">Informations de votre compte et données académiques</p>
            </div>

            {/* Identity card */}
            <div className="bg-gradient-to-r from-navy-800 to-navy-700 rounded-2xl p-6 text-white flex items-center gap-5">
                <div className="w-16 h-16 bg-white/10 rounded-2xl ring-1 ring-white/20 flex items-center justify-center text-2xl font-bold text-white shrink-0">
                    {user?.name?.[0]?.toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                    <div className="text-xl font-bold text-white">{user?.name}</div>
                    <div className="text-navy-300 text-sm mt-0.5">{user?.email}</div>
                    <span className={`text-xs font-semibold mt-2 inline-block px-2.5 py-0.5 rounded-full ${roleColor[user?.role]}`}>
                        {roleLabel[user?.role]}
                    </span>
                </div>
            </div>

            {/* Academic / professional info */}
            {profile && user?.role !== 'admin' && (
                <div className="card">
                    <h2 className="section-title flex items-center gap-2">
                        <BuildingOffice2Icon className="w-4 h-4 text-navy-600" />
                        {user?.role === 'student' ? 'Informations académiques' : 'Informations professionnelles'}
                    </h2>
                    {user?.role === 'student' ? (
                        <>
                            <InfoRow label="Matricule" value={<span className="font-mono">{profile.matricule}</span>} />
                            <InfoRow label="Prénom"    value={profile.first_name} />
                            <InfoRow label="Nom"       value={profile.last_name} />
                            <InfoRow label="Département" value={profile.academic_year?.academic_level?.branch?.department?.name} />
                            <InfoRow label="Branche"   value={profile.academic_year?.academic_level?.branch?.name} />
                            <InfoRow label="Niveau"    value={profile.academic_year?.academic_level?.name} />
                            <InfoRow label="Année"     value={profile.academic_year?.name} />
                            <InfoRow label="Téléphone" value={profile.phone} />
                            <InfoRow label="Adresse"   value={profile.address} />
                        </>
                    ) : (
                        <>
                            <InfoRow label="Prénom"     value={profile.first_name} />
                            <InfoRow label="Nom"        value={profile.last_name} />
                            <InfoRow label="Spécialité" value={profile.specialty} />
                            <InfoRow label="Téléphone"  value={profile.phone} />
                        </>
                    )}
                </div>
            )}

            {/* Edit form */}
            <div className="card">
                <h2 className="section-title flex items-center gap-2">
                    <KeyIcon className="w-4 h-4 text-navy-600" />
                    Modifier mon compte
                </h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="field-label">Nom complet</label>
                        <input className="input-field" value={form.name} onChange={e => set('name', e.target.value)} required />
                    </div>
                    <div>
                        <label className="field-label">Adresse e-mail</label>
                        <input type="email" className="input-field" value={form.email} onChange={e => set('email', e.target.value)} required />
                    </div>
                    {user?.role !== 'admin' && (
                        <div>
                            <label className="field-label">Téléphone</label>
                            <input className="input-field" value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="Ex: 0612345678" />
                        </div>
                    )}

                    <div className="pt-2 border-t border-academic-100">
                        <p className="text-xs text-academic-400 mb-3">Laissez vide pour ne pas modifier le mot de passe.</p>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="field-label">Nouveau mot de passe</label>
                                <input type="password" className="input-field" value={form.password} onChange={e => set('password', e.target.value)} />
                            </div>
                            <div>
                                <label className="field-label">Confirmation</label>
                                <input type="password" className="input-field" value={form.password_confirmation} onChange={e => set('password_confirmation', e.target.value)} />
                            </div>
                        </div>
                    </div>

                    <button type="submit" disabled={loading} className="btn-primary w-full py-3">
                        {loading ? 'Enregistrement...' : 'Mettre à jour le profil'}
                    </button>
                </form>
            </div>
        </div>
    )
}
