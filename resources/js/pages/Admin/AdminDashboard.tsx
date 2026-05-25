import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { 
    Users, 
    BookOpen, 
    DollarSign, 
    ShieldAlert, 
    Check, 
    Trash2, 
    UserCheck,
    UserX,
    Layers,
    Activity,
    Award,
    Server,
    Settings
} from 'lucide-react';

interface User {
    id: number;
    name: string;
    email: string;
    role: 'admin' | 'instructor' | 'student';
    created_at: string;
    courses_count: number;
    enrollments_count: number;
    banned_at: string | null;
}

interface Course {
    id: number;
    title: string;
    price: string;
    level: string;
    instructor?: { name: string };
    category?: { name: string };
}

interface Analytics {
    total_users: number;
    total_instructors: number;
    total_students: number;
    total_courses: number;
    total_enrollments: number;
    total_revenue: number;
}

export const AdminDashboard: React.FC = () => {
    const [analytics, setAnalytics] = useState<Analytics>({
        total_users: 0,
        total_instructors: 0,
        total_students: 0,
        total_courses: 0,
        total_enrollments: 0,
        total_revenue: 0.0
    });
    const [pendingCourses, setPendingCourses] = useState<Course[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [activeTab, setActiveTab] = useState<'approvals' | 'users' | 'system'>('approvals');
    const [loading, setLoading] = useState(true);
    const [systemLogs] = useState<any[]>([
        { id: 1, type: 'info', service: 'AUTH', message: 'User registration event logged for student@skillhub.com', date: new Date().toISOString() },
        { id: 2, type: 'success', service: 'ADMIN', message: 'Course approval published: Mastering Advanced Laravel APIs', date: new Date().toISOString() },
        { id: 3, type: 'warning', service: 'SECURITY', message: 'Rate limit threshold reached for endpoint /api/login', date: new Date().toISOString() },
        { id: 4, type: 'info', service: 'STORAGE', message: 'New avatar upload stored under storage/app/public/uploads', date: new Date().toISOString() }
    ]);

    const fetchAdminData = async () => {
        try {
            const dashboardRes = await api.get('/api/admin/dashboard');
            setAnalytics(dashboardRes.data.analytics);
            setPendingCourses(dashboardRes.data.pending_courses || []);

            const usersRes = await api.get('/api/admin/users');
            setUsers(usersRes.data || []);
        } catch (err) {
            console.error('Error fetching admin dashboard data', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAdminData();
    }, []);

    const handleApproveCourse = async (id: number) => {
        try {
            await api.post(`/api/admin/courses/${id}/approve`);
            setPendingCourses(prev => prev.filter(c => c.id !== id));
            // Recalculate stats
            fetchAdminData();
            alert('Course approved and published successfully.');
        } catch (err) {
            console.error('Error approving course', err);
            alert('Failed to approve course.');
        }
    };

    const handleUpdateUserRole = async (userId: number, currentRole: string, newRole: string) => {
        if (currentRole === newRole) return;
        
        try {
            await api.put(`/api/admin/users/${userId}/role`, { role: newRole });
            setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: newRole as any } : u));
            // Recalculate stats
            fetchAdminData();
            alert('User role updated successfully.');
        } catch (err: any) {
            console.error('Error updating user role', err);
            alert(err.response?.data?.message || 'Failed to update user role.');
        }
    };

    const handleToggleBan = async (userId: number, isCurrentlyBanned: boolean) => {
        const action = isCurrentlyBanned ? 'activate' : 'deactivate';
        if (!confirm(`Are you sure you want to ${action} this user's account?`)) {
            return;
        }

        try {
            const res = await api.post(`/api/admin/users/${userId}/ban`);
            setUsers(prev => prev.map(u => u.id === userId ? { ...u, banned_at: res.data.user.banned_at } : u));
            alert(res.data.message);
        } catch (err: any) {
            console.error('Error toggling user ban', err);
            alert(err.response?.data?.message || 'Failed to toggle user status.');
        }
    };

    const handleDeleteUser = async (userId: number) => {
        if (!confirm('Are you sure you want to delete this user? This will remove all their content and records from the platform.')) {
            return;
        }

        try {
            await api.delete(`/api/admin/users/${userId}`);
            setUsers(prev => prev.filter(u => u.id !== userId));
            // Recalculate stats
            fetchAdminData();
            alert('User deleted.');
        } catch (err: any) {
            console.error('Error deleting user', err);
            alert(err.response?.data?.message || 'Failed to delete user.');
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[50vh]">
                <div className="h-8 w-8 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="space-y-8 max-w-7xl mx-auto">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center space-x-3">
                    <ShieldAlert className="h-8 w-8 text-indigo-400" />
                    <span>Admin Command Center</span>
                </h1>
                <p className="text-sm text-gray-400 mt-2">Oversee SaaS platform analytics, course approvals, and user accounts.</p>
            </div>

            {/* Aggregated platform stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-[#0a0e1a]/80 border border-gray-800 p-6 rounded-2xl flex items-center space-x-4 shadow-xl">
                    <div className="p-3 bg-indigo-500/10 rounded-xl text-indigo-400">
                        <Users className="h-6 w-6" />
                    </div>
                    <div>
                        <span className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">Total Users</span>
                        <span className="text-2xl font-bold text-white mt-1 block">{analytics.total_users}</span>
                    </div>
                </div>

                <div className="bg-[#0a0e1a]/80 border border-gray-800 p-6 rounded-2xl flex items-center space-x-4 shadow-xl">
                    <div className="p-3 bg-green-500/10 rounded-xl text-green-400">
                        <DollarSign className="h-6 w-6" />
                    </div>
                    <div>
                        <span className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">Platform Revenue</span>
                        <span className="text-2xl font-bold text-white mt-1 block">${analytics.total_revenue}</span>
                    </div>
                </div>

                <div className="bg-[#0a0e1a]/80 border border-gray-800 p-6 rounded-2xl flex items-center space-x-4 shadow-xl">
                    <div className="p-3 bg-purple-500/10 rounded-xl text-purple-400">
                        <BookOpen className="h-6 w-6" />
                    </div>
                    <div>
                        <span className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">Total Courses</span>
                        <span className="text-2xl font-bold text-white mt-1 block">{analytics.total_courses}</span>
                    </div>
                </div>

                <div className="bg-[#0a0e1a]/80 border border-gray-800 p-6 rounded-2xl flex items-center space-x-4 shadow-xl">
                    <div className="p-3 bg-amber-500/10 rounded-xl text-amber-400">
                        <Award className="h-6 w-6" />
                    </div>
                    <div>
                        <span className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">Enrollments</span>
                        <span className="text-2xl font-bold text-white mt-1 block">{analytics.total_enrollments}</span>
                    </div>
                </div>
            </div>

            {/* Tab Controller */}
            <div className="flex border-b border-gray-800">
                <button
                    onClick={() => setActiveTab('approvals')}
                    className={`px-6 py-3 border-b-2 font-semibold text-sm transition-colors ${
                        activeTab === 'approvals'
                            ? 'border-indigo-500 text-indigo-400'
                            : 'border-transparent text-gray-400 hover:text-gray-200'
                    }`}
                >
                    Course Approvals ({pendingCourses.length})
                </button>
                <button
                    onClick={() => setActiveTab('users')}
                    className={`px-6 py-3 border-b-2 font-semibold text-sm transition-colors ${
                        activeTab === 'users'
                            ? 'border-indigo-500 text-indigo-400'
                            : 'border-transparent text-gray-400 hover:text-gray-200'
                    }`}
                >
                    User Directory ({users.length})
                </button>
                <button
                    onClick={() => setActiveTab('system')}
                    className={`px-6 py-3 border-b-2 font-semibold text-sm transition-colors ${
                        activeTab === 'system'
                            ? 'border-indigo-500 text-indigo-400'
                            : 'border-transparent text-gray-400 hover:text-gray-200'
                    }`}
                >
                    System Logs & Config
                </button>
            </div>

            {/* Tab Views */}
            {activeTab === 'approvals' ? (
                <div className="bg-[#0a0e1a]/80 border border-gray-800 rounded-3xl overflow-hidden shadow-2xl">
                    {pendingCourses.length === 0 ? (
                        <div className="p-16 text-center">
                            <Check className="h-10 w-10 text-green-500 mx-auto mb-4" />
                            <h3 className="font-bold text-white text-sm">All Caught Up</h3>
                            <p className="text-xs text-gray-500 mt-2">No courses are currently awaiting administrator approval.</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-gray-800 text-xs font-bold text-gray-500 uppercase tracking-wider bg-gray-900/30">
                                        <th className="px-6 py-4">Course Details</th>
                                        <th className="px-6 py-4">Instructor</th>
                                        <th className="px-6 py-4">Category</th>
                                        <th className="px-6 py-4">Tuition Price</th>
                                        <th className="px-6 py-4 text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-900/40 text-sm">
                                    {pendingCourses.map((course) => (
                                        <tr key={course.id} className="hover:bg-gray-800/10 transition-colors">
                                            <td className="px-6 py-4 font-bold text-white">{course.title}</td>
                                            <td className="px-6 py-4 text-gray-400">{course.instructor?.name}</td>
                                            <td className="px-6 py-4 text-gray-400">
                                                <span className="bg-indigo-950 text-indigo-400 text-xs px-2 py-0.5 rounded border border-indigo-900 uppercase">
                                                    {course.category?.name}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 font-semibold text-gray-300">
                                                {parseFloat(course.price) === 0 ? 'Free' : `$${course.price}`}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <button
                                                    onClick={() => handleApproveCourse(course.id)}
                                                    className="inline-flex items-center space-x-1.5 bg-green-600 hover:bg-green-500 text-white font-semibold text-xs px-3.5 py-2 rounded-xl transition-all"
                                                >
                                                    <Check className="h-4 w-4" />
                                                    <span>Approve & Publish</span>
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            ) : activeTab === 'users' ? (
                <div className="bg-[#0a0e1a]/80 border border-gray-800 rounded-3xl overflow-hidden shadow-2xl">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-gray-800 text-xs font-bold text-gray-500 uppercase tracking-wider bg-gray-900/30">
                                    <th className="px-6 py-4">User Details</th>
                                    <th className="px-6 py-4">Role Badge</th>
                                    <th className="px-6 py-4">Courses Created</th>
                                    <th className="px-6 py-4">Enrollments Count</th>
                                    <th className="px-6 py-4 text-right">Action Controls</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-900/40 text-sm">
                                {users.map((item) => (
                                    <tr key={item.id} className="hover:bg-gray-800/10 transition-colors">
                                        <td className="px-6 py-4">
                                            <p className="font-bold text-white">{item.name}</p>
                                            <span className="text-xs text-gray-500 mt-1 block">{item.email}</span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <select
                                                value={item.role}
                                                onChange={(e) => handleUpdateUserRole(item.id, item.role, e.target.value)}
                                                className="bg-[#0d1323] border border-gray-800 text-xs rounded-xl px-2 py-1.5 text-gray-300 focus:outline-none"
                                            >
                                                <option value="student">Student</option>
                                                <option value="instructor">Instructor</option>
                                                <option value="admin">Admin</option>
                                            </select>
                                        </td>
                                        <td className="px-6 py-4 text-gray-400 font-semibold">{item.courses_count || 0}</td>
                                        <td className="px-6 py-4 text-gray-400 font-semibold">{item.enrollments_count || 0}</td>
                                        <td className="px-6 py-4 text-right">
                                            <button
                                                onClick={() => handleToggleBan(item.id, !!item.banned_at)}
                                                className={`p-2 rounded-lg transition-all mr-2 ${
                                                    item.banned_at 
                                                        ? 'bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30' 
                                                        : 'bg-green-500/10 text-green-400 hover:bg-green-500/20'
                                                }`}
                                                title={item.banned_at ? 'Activate Account' : 'Deactivate Account'}
                                            >
                                                {item.banned_at ? <UserX className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}
                                            </button>
                                            <button
                                                onClick={() => handleDeleteUser(item.id)}
                                                className="p-2 bg-gray-800/80 hover:bg-red-500/10 hover:text-red-400 text-gray-400 rounded-lg transition-all"
                                                title="Delete User Account"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            ) : (
                /* System Logs & Config Tab */
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                    {/* Left config list */}
                    <div className="lg:col-span-1 bg-[#0a0e1a]/80 border border-gray-800 rounded-3xl p-6 shadow-xl space-y-6">
                        <h3 className="text-sm font-bold text-white flex items-center space-x-2 border-b border-gray-900 pb-3">
                            <Settings className="h-4 w-4 text-indigo-400" />
                            <span>Operational Configurations</span>
                        </h3>
                        <div className="space-y-4 text-xs">
                            <div className="flex justify-between items-center py-2 border-b border-gray-900/50">
                                <span className="text-gray-400">SaaS App Environment</span>
                                <span className="text-white bg-indigo-950 px-2 py-0.5 rounded border border-indigo-900/50 font-bold uppercase">Production Mode</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-gray-900/50">
                                <span className="text-gray-400">Storage Driver</span>
                                <span className="text-white font-semibold">Local Storage Disk</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-gray-900/50">
                                <span className="text-gray-400">Database Engine</span>
                                <span className="text-white font-semibold">MySQL 8.0</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-gray-900/50">
                                <span className="text-gray-400">Auth provider</span>
                                <span className="text-white font-semibold">Laravel Breeze/Sanctum</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-gray-900/50">
                                <span className="text-gray-400">Vite Dev Server</span>
                                <span className="text-indigo-400 font-mono">http://localhost:5173</span>
                            </div>
                            <div className="flex justify-between items-center py-2">
                                <span className="text-gray-400">Laravel REST Gateway</span>
                                <span className="text-indigo-400 font-mono">http://localhost:8000</span>
                            </div>
                        </div>
                    </div>

                    {/* Right System Logs list */}
                    <div className="lg:col-span-2 bg-[#0a0e1a]/80 border border-gray-800 rounded-3xl p-6 shadow-xl space-y-6">
                        <h3 className="text-sm font-bold text-white flex items-center space-x-2 border-b border-gray-900 pb-3">
                            <Server className="h-4 w-4 text-indigo-400" />
                            <span>System Security & Event Audit logs</span>
                        </h3>
                        <div className="space-y-4">
                            {systemLogs.map((log) => {
                                let badgeColor = 'bg-gray-950 border-gray-800 text-gray-400';
                                if (log.type === 'success') badgeColor = 'bg-green-950/20 border-green-900/20 text-green-400';
                                if (log.type === 'warning') badgeColor = 'bg-yellow-950/20 border-yellow-900/20 text-yellow-400';
                                if (log.type === 'error') badgeColor = 'bg-red-950/20 border-red-900/20 text-red-400';

                                return (
                                    <div key={log.id} className="p-3 bg-[#080d19]/60 border border-gray-900 rounded-xl space-y-2">
                                        <div className="flex justify-between items-center text-[10px]">
                                            <div className="flex items-center space-x-2">
                                                <span className={`px-2 py-0.5 rounded border text-[9px] font-bold ${badgeColor}`}>
                                                    {log.service}
                                                </span>
                                            </div>
                                            <span className="text-gray-500">{new Date(log.date).toLocaleTimeString()}</span>
                                        </div>
                                        <p className="text-xs text-gray-300 font-light">{log.message}</p>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
