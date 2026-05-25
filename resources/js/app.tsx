import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppLayout } from './layouts/AppLayout';
import { Login } from './pages/Auth/Login';
import { Register } from './pages/Auth/Register';
import { StudentDashboard } from './pages/Student/StudentDashboard';
import { CourseCatalog } from './pages/Student/CourseCatalog';
import { CourseView } from './pages/Student/CourseView';
import { LessonViewer } from './pages/Student/LessonViewer';
import { InstructorDashboard } from './pages/Instructor/InstructorDashboard';
import { CourseEditor } from './pages/Instructor/CourseEditor';
import { AdminDashboard } from './pages/Admin/AdminDashboard';
import { ProfileSettings } from './pages/Profile/ProfileSettings';
import { ToastProvider } from './context/ToastContext';

// Helper Route to lock pages from guests
const ProtectedRoute = ({ children, allowedRoles }: { children: React.ReactNode; allowedRoles?: string[] }) => {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-[#070b13]">
                <div className="h-8 w-8 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
        // Re-route to their custom dashboard
        if (user.role === 'admin') return <Navigate to="/admin" replace />;
        if (user.role === 'instructor') return <Navigate to="/instructor" replace />;
        return <Navigate to="/dashboard" replace />;
    }

    return <>{children}</>;
};

// Helper Route to lock Login/Register from signed-in sessions
const GuestRoute = ({ children }: { children: React.ReactNode }) => {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-[#070b13]">
                <div className="h-8 w-8 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
            </div>
        );
    }

    if (user) {
        if (user.role === 'admin') return <Navigate to="/admin" replace />;
        if (user.role === 'instructor') return <Navigate to="/instructor" replace />;
        return <Navigate to="/dashboard" replace />;
    }

    return <>{children}</>;
};

const App: React.FC = () => {
    return (
        <AuthProvider>
            <ToastProvider>
                <Router>
                    <Routes>
                        {/* Guest Authentication Routes */}
                        <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
                        <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />

                        {/* Student Protected Routes (AppLayout Wrapper) */}
                        <Route path="/dashboard" element={
                            <ProtectedRoute allowedRoles={['student']}>
                                <AppLayout><StudentDashboard /></AppLayout>
                            </ProtectedRoute>
                        } />
                        <Route path="/catalog" element={
                            <ProtectedRoute>
                                <AppLayout><CourseCatalog /></AppLayout>
                            </ProtectedRoute>
                        } />
                        <Route path="/courses/:slug" element={
                            <ProtectedRoute>
                                <AppLayout><CourseView /></AppLayout>
                            </ProtectedRoute>
                        } />
                        
                        {/* Lesson Viewer is a distraction-free standalone layout (uses own sidebar) */}
                        <Route path="/courses/:slug/lessons" element={
                            <ProtectedRoute allowedRoles={['student', 'instructor', 'admin']}>
                                <LessonViewer />
                            </ProtectedRoute>
                        } />

                        {/* Instructor Protected Routes */}
                        <Route path="/instructor" element={
                            <ProtectedRoute allowedRoles={['instructor']}>
                                <AppLayout><InstructorDashboard /></AppLayout>
                            </ProtectedRoute>
                        } />
                        <Route path="/instructor/courses/new" element={
                            <ProtectedRoute allowedRoles={['instructor']}>
                                <AppLayout><CourseEditor /></AppLayout>
                            </ProtectedRoute>
                        } />
                        <Route path="/instructor/courses/:id/edit" element={
                            <ProtectedRoute allowedRoles={['instructor', 'admin']}>
                                <AppLayout><CourseEditor /></AppLayout>
                            </ProtectedRoute>
                        } />

                        {/* Admin Protected Routes */}
                        <Route path="/admin" element={
                            <ProtectedRoute allowedRoles={['admin']}>
                                <AppLayout><AdminDashboard /></AppLayout>
                            </ProtectedRoute>
                        } />

                        {/* Settings Page (All Users) */}
                        <Route path="/settings" element={
                            <ProtectedRoute>
                                <AppLayout><ProfileSettings /></AppLayout>
                            </ProtectedRoute>
                        } />

                        {/* Fallback Catch-all Route */}
                        <Route path="*" element={<Navigate to="/login" replace />} />
                    </Routes>
                </Router>
            </ToastProvider>
        </AuthProvider>
    );
};

export default App;
