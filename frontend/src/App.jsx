import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'

// Single role-aware layout wrapper (fixes blank page on /dashboard)
import RoleBasedLayout from './layouts/RoleBasedLayout'

// Pages
import LoginPage from './pages/LoginPage'
import ProfilePage from './pages/ProfilePage'

// Admin pages
import DashboardPage from './pages/DashboardPage'
import StudentsPage from './pages/StudentsPage'
import TeachersPage from './pages/TeachersPage'
import ClassesPage from './pages/ClassesPage'
import DepartmentsPage from './pages/DepartmentsPage'
import BranchesPage from './pages/BranchesPage'
import ModulesPage from './pages/ModulesPage'
import SchedulePage from './pages/SchedulePage'
import GradesPage from './pages/GradesPage'
import DocumentsPage from './pages/DocumentsPage'

// Student pages
import StudentDashboard from './pages/student/StudentDashboard'
import StudentModulesPage from './pages/student/StudentModulesPage'
import StudentGradesPage from './pages/student/StudentGradesPage'
import StudentSchedulePage from './pages/student/StudentSchedulePage'
import StudentDocumentsPage from './pages/student/StudentDocumentsPage'

// Teacher pages
import TeacherDashboardPage from './pages/teacher/TeacherDashboardPage'
import TeacherModulesPage from './pages/teacher/TeacherModulesPage'
import TeacherSchedulePage from './pages/teacher/TeacherSchedulePage'
import TeacherGradesPage from './pages/teacher/TeacherGradesPage'
import TeacherStudentsPage from './pages/teacher/TeacherStudentsPage'
import TeacherDocumentsPage from './pages/teacher/TeacherDocumentsPage'

/** Redirects to /login if not authenticated */
function RequireAuth({ children }) {
    const { user, loading } = useAuth()
    if (loading) return (
        <div className="flex items-center justify-center h-screen bg-slate-50">
            <div className="animate-spin w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full" />
        </div>
    )
    if (!user) return <Navigate to="/login" replace />
    return children
}

/** Redirects already-authenticated users away from login */
function GuestRoute({ children }) {
    const { user, loading } = useAuth()
    if (loading) return null
    if (user) return <Navigate to="/dashboard" replace />
    return children
}

/** Blocks a page if the user's role is not in the allowed list */
function RoleGuard({ roles, children }) {
    const { user } = useAuth()
    if (roles && !roles.includes(user?.role)) return <Navigate to="/dashboard" replace />
    return children
}

function AppRoutes() {
    return (
        <Routes>
            {/* Public */}
            <Route path="/login" element={<GuestRoute><LoginPage /></GuestRoute>} />

            {/* All protected routes share ONE layout wrapper */}
            <Route path="/" element={
                <RequireAuth>
                    <RoleBasedLayout />
                </RequireAuth>
            }>
                <Route index element={<Navigate to="/dashboard" replace />} />

                {/* ── Dashboard (each role sees its own via RoleBasedLayout) ── */}
                <Route path="dashboard" element={
                    <RoleDashboard />
                } />

                {/* ── Profile (all roles) ── */}
                <Route path="profile" element={<ProfilePage />} />

                {/* ── Admin-only pages ── */}
                <Route path="students"  element={<RoleGuard roles={['admin']}><StudentsPage /></RoleGuard>} />
                <Route path="teachers"  element={<RoleGuard roles={['admin']}><TeachersPage /></RoleGuard>} />
                <Route path="departments" element={<RoleGuard roles={['admin']}><DepartmentsPage /></RoleGuard>} />
                <Route path="branches"    element={<RoleGuard roles={['admin']}><BranchesPage /></RoleGuard>} />
                <Route path="classes"   element={<RoleGuard roles={['admin']}><ClassesPage /></RoleGuard>} />
                <Route path="modules"   element={<RoleGuard roles={['admin']}><ModulesPage /></RoleGuard>} />
                <Route path="schedules" element={<RoleGuard roles={['admin']}><SchedulePage /></RoleGuard>} />
                <Route path="grades"    element={<RoleGuard roles={['admin']}><GradesPage /></RoleGuard>} />
                <Route path="documents" element={<RoleGuard roles={['admin']}><DocumentsPage /></RoleGuard>} />

                {/* ── Teacher pages ── */}
                <Route path="teacher/students"  element={<RoleGuard roles={['teacher']}><TeacherStudentsPage /></RoleGuard>} />
                <Route path="teacher/modules"   element={<RoleGuard roles={['teacher']}><TeacherModulesPage /></RoleGuard>} />
                <Route path="teacher/schedule"  element={<RoleGuard roles={['teacher']}><TeacherSchedulePage /></RoleGuard>} />
                <Route path="teacher/grades"    element={<RoleGuard roles={['teacher']}><TeacherGradesPage /></RoleGuard>} />
                <Route path="teacher/documents" element={<RoleGuard roles={['teacher']}><TeacherDocumentsPage /></RoleGuard>} />

                {/* ── Student pages ── */}
                <Route path="student/modules"   element={<RoleGuard roles={['student']}><StudentModulesPage /></RoleGuard>} />
                <Route path="student/schedule"  element={<RoleGuard roles={['student']}><StudentSchedulePage /></RoleGuard>} />
                <Route path="student/grades"    element={<RoleGuard roles={['student']}><StudentGradesPage /></RoleGuard>} />
                <Route path="student/documents" element={<RoleGuard roles={['student']}><StudentDocumentsPage /></RoleGuard>} />
            </Route>

            <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
    )
}

/** Renders the correct dashboard component based on authenticated user role */
function RoleDashboard() {
    const { user } = useAuth()
    switch (user?.role) {
        case 'admin':   return <DashboardPage />
        case 'teacher': return <TeacherDashboardPage />
        case 'student': return <StudentDashboard />
        default:
            return (
                <div className="flex items-center justify-center h-64">
                    <div className="card text-center p-8">
                        <p className="text-slate-500">Rôle non reconnu : <code>{user?.role}</code></p>
                    </div>
                </div>
            )
    }
}

export default function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <AppRoutes />
            </AuthProvider>
        </BrowserRouter>
    )
}
