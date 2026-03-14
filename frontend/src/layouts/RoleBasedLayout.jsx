import { Outlet } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import AdminLayout from './AdminLayout'
import TeacherLayout from './TeacherLayout'
import StudentLayout from './StudentLayout'

/**
 * RoleBasedLayout — picks the correct layout for the logged-in user.
 * This avoids the React Router v6 limitation where only the first
 * matching Route is rendered, which caused blank pages when three
 * competing <Route path="/"> blocks were used.
 */
export default function RoleBasedLayout() {
    const { user } = useAuth()

    if (!user) return null

    switch (user.role) {
        case 'admin':
            return <AdminLayout />
        case 'teacher':
            return <TeacherLayout />
        case 'student':
            return <StudentLayout />
        default:
            return (
                <div className="flex items-center justify-center h-screen bg-slate-50">
                    <div className="card text-center p-12 max-w-md">
                        <div className="text-4xl mb-4">⚠️</div>
                        <h1 className="text-xl font-bold text-slate-800 mb-2">Rôle non reconnu</h1>
                        <p className="text-slate-500">
                            Votre compte a le rôle <code className="bg-slate-100 px-2 py-0.5 rounded">{user.role}</code> qui n'est pas supporté.
                        </p>
                        <p className="text-sm text-slate-400 mt-2">Contactez votre administrateur.</p>
                    </div>
                </div>
            )
    }
}
