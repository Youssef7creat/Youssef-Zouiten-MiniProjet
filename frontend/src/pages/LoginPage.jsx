import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { ExclamationCircleIcon, ShieldCheckIcon } from '@heroicons/react/24/outline'

const demoAccounts = [
    { role: 'Administrateur', email: 'admin@school.com',   color: 'bg-navy-100 text-navy-800 border-navy-200' },
    { role: 'Enseignant',     email: 'teacher@school.com', color: 'bg-sky-100 text-sky-800 border-sky-200' },
    { role: 'Étudiant',       email: 'student@school.com', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
]

export default function LoginPage() {
    const { login, loading } = useAuth()
    const navigate            = useNavigate()
    const [email, setEmail]   = useState('')
    const [password, setPassword] = useState('')
    const [error, setError]   = useState('')

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        const result = await login(email, password)
        if (result.success) {
            navigate('/dashboard')
        } else {
            setError(result.error || 'Identifiants incorrects. Veuillez réessayer.')
        }
    }

    const fillDemo = (demoEmail) => {
        setEmail(demoEmail)
        setPassword('password')
        setError('')
    }

    return (
        <div className="min-h-screen flex bg-academic-50">

            {/* ── Left panel – institutional branding ── */}
            <div className="hidden lg:flex lg:w-1/2 bg-navy-900 flex-col justify-between p-12 relative overflow-hidden">
                {/* Background geometric pattern */}
                <div className="absolute inset-0 opacity-[0.04]"
                    style={{
                        backgroundImage: `
                            linear-gradient(0deg, transparent 24%, rgba(255,255,255,1) 25%, rgba(255,255,255,1) 26%, transparent 27%, transparent 74%, rgba(255,255,255,1) 75%, rgba(255,255,255,1) 76%, transparent 77%),
                            linear-gradient(90deg, transparent 24%, rgba(255,255,255,1) 25%, rgba(255,255,255,1) 26%, transparent 27%, transparent 74%, rgba(255,255,255,1) 75%, rgba(255,255,255,1) 76%, transparent 77%)
                        `,
                        backgroundSize: '50px 50px',
                    }}
                />
                {/* Gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-br from-navy-950/60 via-transparent to-navy-800/40" />

                <div className="relative z-10">
                    {/* Brand */}
                    <div className="flex items-center gap-3 mb-16">
                        <div className="w-11 h-11 bg-white/10 rounded-xl flex items-center justify-center ring-1 ring-white/20">
                            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 14l9-5-9-5-9 5 9 5z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
                            </svg>
                        </div>
                        <div>
                            <div className="text-white font-bold text-lg leading-tight">GestAcadémique</div>
                            <div className="text-navy-400 text-xs">Plateforme institutionnelle</div>
                        </div>
                    </div>

                    {/* Headline */}
                    <div className="space-y-4">
                        <h1 className="text-4xl font-bold text-white leading-tight">
                            Portail de gestion<br />
                            <span className="text-navy-300">académique</span>
                        </h1>
                        <p className="text-navy-300 text-base leading-relaxed max-w-sm">
                            Accédez à votre espace personnalisé pour gérer vos cours, notes, emplois du temps et documents académiques.
                        </p>
                    </div>
                </div>

                {/* Feature list */}
                <div className="relative z-10 space-y-3">
                    {[
                        'Gestion des étudiants et enseignants',
                        'Emplois du temps et modules',
                        'Notes et relevés académiques',
                        'Documents pédagogiques centralisés',
                    ].map((feature) => (
                        <div key={feature} className="flex items-center gap-3 text-navy-300 text-sm">
                            <div className="w-1.5 h-1.5 rounded-full bg-navy-400 shrink-0" />
                            {feature}
                        </div>
                    ))}
                    <p className="text-navy-600 text-xs mt-6 pt-4 border-t border-navy-800">
                        © 2025 GestAcadémique · Système de gestion académique institutionnel
                    </p>
                </div>
            </div>

            {/* ── Right panel – login form ── */}
            <div className="flex-1 flex items-center justify-center p-6">
                <div className="w-full max-w-md">

                    {/* Mobile brand */}
                    <div className="lg:hidden flex items-center gap-2 mb-8 justify-center">
                        <div className="w-8 h-8 bg-navy-800 rounded-lg flex items-center justify-center">
                            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
                            </svg>
                        </div>
                        <span className="font-bold text-navy-900">GestAcadémique</span>
                    </div>

                    {/* Heading */}
                    <div className="mb-8">
                        <h2 className="text-2xl font-bold text-academic-900">Connexion</h2>
                        <p className="text-academic-500 text-sm mt-1">Entrez vos identifiants pour accéder à votre espace</p>
                    </div>

                    {/* Error */}
                    {error && (
                        <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl px-4 py-3 mb-6">
                            <ExclamationCircleIcon className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                            <p className="text-sm text-red-700">{error}</p>
                        </div>
                    )}

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label className="field-label">Adresse e-mail</label>
                            <input
                                type="email"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                className="input-field"
                                placeholder="exemple@universite.fr"
                                required
                                autoFocus
                            />
                        </div>
                        <div>
                            <label className="field-label">Mot de passe</label>
                            <input
                                type="password"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                className="input-field"
                                placeholder="••••••••"
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="btn-primary w-full py-3 text-sm font-semibold flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                <>
                                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Connexion en cours...
                                </>
                            ) : (
                                <>
                                    <ShieldCheckIcon className="w-4 h-4" />
                                    Se connecter
                                </>
                            )}
                        </button>
                    </form>

                    {/* Demo accounts */}
                    <div className="mt-8 pt-6 border-t border-academic-200">
                        <p className="text-xs font-semibold text-academic-500 uppercase tracking-wider mb-3">
                            Comptes de démonstration
                        </p>
                        <div className="space-y-2">
                            {demoAccounts.map(({ role, email: demoEmail, color }) => (
                                <button
                                    key={demoEmail}
                                    type="button"
                                    onClick={() => fillDemo(demoEmail)}
                                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg border text-left transition-all hover:opacity-90 active:scale-[0.99] ${color}`}
                                >
                                    <span className="text-xs font-semibold">{role}</span>
                                    <span className="text-xs font-mono opacity-75">{demoEmail}</span>
                                </button>
                            ))}
                            <p className="text-[10px] text-academic-400 mt-2 text-center">
                                Cliquez sur un compte pour remplir automatiquement les champs · mot de passe : <span className="font-mono">password</span>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
