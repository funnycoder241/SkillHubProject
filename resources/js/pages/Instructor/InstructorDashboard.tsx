import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { 
    Users, 
    BookOpen, 
    DollarSign, 
    Star, 
    Plus, 
    Edit, 
    Trash2,
    CheckCircle,
    Clock,
    AlertCircle,
    BarChart3
} from 'lucide-react';

interface Course {
    id: number;
    title: string;
    price: string;
    status: 'draft' | 'pending_approval' | 'published';
    created_at: string;
    enrollments_count: number;
    category?: { name: string };
}

interface Analytics {
    total_courses: number;
    total_students: number;
    total_earnings: number;
    average_rating: number;
}

export const InstructorDashboard: React.FC = () => {
    const { showToast } = useToast();
    const [courses, setCourses] = useState<Course[]>([]);
    const [analytics, setAnalytics] = useState<Analytics>({
        total_courses: 0,
        total_students: 0,
        total_earnings: 0.0,
        average_rating: 0.0
    });
    const [loading, setLoading] = useState(true);

    const fetchDashboard = async () => {
        try {
            const res = await api.get('/api/instructor/dashboard');
            setCourses(res.data.courses || []);
            setAnalytics(res.data.analytics);
        } catch (err) {
            console.error('Error fetching instructor dashboard', err);
            showToast('Failed to load dashboard metrics.', 'error');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboard();
    }, []);

    const handleDeleteCourse = async (id: number) => {
        if (!confirm('Are you sure you want to delete this course? This will permanently remove all lessons, reviews, and progress data associated with it.')) {
            return;
        }

        try {
            await api.delete(`/api/courses/${id}`);
            setCourses(prev => prev.filter(c => c.id !== id));
            showToast('Course deleted successfully.', 'success');
            // Recalculate stats
            fetchDashboard();
        } catch (err) {
            console.error('Error deleting course', err);
            showToast('Failed to delete course.', 'error');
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
            <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold tracking-tight text-white">Instructor Dashboard</h1>
                    <p className="text-sm text-gray-400 mt-2">Manage your curriculum and view student analytics.</p>
                </div>
                <Link 
                    to="/instructor/courses/new" 
                    className="inline-flex items-center space-x-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-5 py-3 rounded-xl font-semibold shadow-lg shadow-indigo-500/20 hover:opacity-90 transition-opacity cursor-pointer"
                >
                    <Plus className="h-5 w-5" />
                    <span>Create Course</span>
                </Link>
            </div>

            {/* Analytics Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-[#0a0e1a]/80 border border-gray-800 p-6 rounded-2xl flex items-center space-x-4 shadow-xl hover:border-gray-700 transition-all duration-300">
                    <div className="p-3 bg-indigo-500/10 rounded-xl text-indigo-400">
                        <Users className="h-6 w-6" />
                    </div>
                    <div>
                        <span className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">Total Students</span>
                        <span className="text-2xl font-bold text-white mt-1 block">{analytics.total_students}</span>
                    </div>
                </div>

                <div className="bg-[#0a0e1a]/80 border border-gray-800 p-6 rounded-2xl flex items-center space-x-4 shadow-xl hover:border-gray-700 transition-all duration-300">
                    <div className="p-3 bg-green-500/10 rounded-xl text-green-400">
                        <DollarSign className="h-6 w-6" />
                    </div>
                    <div>
                        <span className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">Earnings</span>
                        <span className="text-2xl font-bold text-white mt-1 block">${analytics.total_earnings}</span>
                    </div>
                </div>

                <div className="bg-[#0a0e1a]/80 border border-gray-800 p-6 rounded-2xl flex items-center space-x-4 shadow-xl hover:border-gray-700 transition-all duration-300">
                    <div className="p-3 bg-amber-500/10 rounded-xl text-amber-400">
                        <Star className="h-6 w-6" />
                    </div>
                    <div>
                        <span className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">Average Rating</span>
                        <span className="text-2xl font-bold text-white mt-1 block">{analytics.average_rating}</span>
                    </div>
                </div>

                <div className="bg-[#0a0e1a]/80 border border-gray-800 p-6 rounded-2xl flex items-center space-x-4 shadow-xl hover:border-gray-700 transition-all duration-300">
                    <div className="p-3 bg-purple-500/10 rounded-xl text-purple-400">
                        <BookOpen className="h-6 w-6" />
                    </div>
                    <div>
                        <span className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">Courses Pub.</span>
                        <span className="text-2xl font-bold text-white mt-1 block">{analytics.total_courses}</span>
                    </div>
                </div>
            </div>

            {/* Main content split layout */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                {/* Left side: Created Courses Table */}
                <div className="lg:col-span-2 bg-[#0a0e1a]/80 border border-gray-800 rounded-3xl overflow-hidden shadow-2xl">
                    <div className="px-6 py-5 border-b border-gray-800 flex justify-between items-center">
                        <h2 className="text-lg font-bold text-white">Your Courses ({courses.length})</h2>
                    </div>

                    {courses.length === 0 ? (
                        <div className="p-16 text-center">
                            <BookOpen className="h-12 w-12 text-gray-700 mx-auto mb-4" />
                            <p className="text-gray-400 mb-4">You have not created any courses yet.</p>
                            <Link 
                                to="/instructor/courses/new"
                                className="bg-indigo-650 hover:bg-indigo-600 text-white font-semibold text-xs px-5 py-2.5 rounded-xl transition-all cursor-pointer"
                            >
                                Create Your First Course
                            </Link>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-gray-800 text-xs font-bold text-gray-500 uppercase tracking-wider bg-gray-900/30">
                                        <th className="px-6 py-4">Course Info</th>
                                        <th className="px-6 py-4">Price</th>
                                        <th className="px-6 py-4">Students Enrolled</th>
                                        <th className="px-6 py-4">Status</th>
                                        <th className="px-6 py-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-900/40 text-sm">
                                    {courses.map((course) => (
                                        <tr key={course.id} className="hover:bg-gray-800/10 transition-colors group">
                                            <td className="px-6 py-4">
                                                <p className="font-bold text-white group-hover:text-indigo-400 transition-colors">
                                                    {course.title}
                                                </p>
                                                <span className="text-xs text-gray-500 mt-1 block">
                                                    Created on {new Date(course.created_at).toLocaleDateString()}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 font-semibold text-gray-300">
                                                {parseFloat(course.price) === 0 ? 'Free' : `$${course.price}`}
                                            </td>
                                            <td className="px-6 py-4 font-semibold text-gray-300">
                                                {course.enrollments_count}
                                            </td>
                                            <td className="px-6 py-4">
                                                {course.status === 'published' && (
                                                    <span className="inline-flex items-center space-x-1 bg-green-500/10 text-green-400 border border-green-500/20 text-xs font-medium px-2.5 py-0.5 rounded-full">
                                                        <CheckCircle className="h-3.5 w-3.5" />
                                                        <span>Published</span>
                                                    </span>
                                                )}
                                                {course.status === 'pending_approval' && (
                                                    <span className="inline-flex items-center space-x-1 bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs font-medium px-2.5 py-0.5 rounded-full">
                                                        <Clock className="h-3.5 w-3.5" />
                                                        <span>Pending Approval</span>
                                                    </span>
                                                )}
                                                {course.status === 'draft' && (
                                                    <span className="inline-flex items-center space-x-1 bg-gray-500/10 text-gray-400 border border-gray-500/20 text-xs font-medium px-2.5 py-0.5 rounded-full">
                                                        <AlertCircle className="h-3.5 w-3.5" />
                                                        <span>Draft</span>
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex justify-end space-x-2.5">
                                                    <Link 
                                                        to={`/instructor/courses/${course.id}/edit`}
                                                        className="p-2 bg-gray-800/80 hover:bg-indigo-650 hover:text-white text-gray-400 rounded-lg transition-all"
                                                        title="Edit Course"
                                                    >
                                                        <Edit className="h-4 w-4" />
                                                    </Link>
                                                    <button
                                                        onClick={() => handleDeleteCourse(course.id)}
                                                        className="p-2 bg-gray-800/80 hover:bg-red-500/10 hover:text-red-400 text-gray-400 rounded-lg transition-all cursor-pointer"
                                                        title="Delete Course"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Right side: Analytics Enrollment Distribution Chart */}
                {courses.length > 0 && (
                    <div className="bg-[#0a0e1a]/80 border border-gray-800 p-6 rounded-3xl shadow-2xl space-y-6">
                        <div className="flex items-center space-x-2.5">
                            <BarChart3 className="h-5 w-5 text-indigo-400" />
                            <div>
                                <h2 className="text-lg font-bold text-white">Enrollment Metrics</h2>
                                <p className="text-[10px] text-gray-500 mt-0.5">Students enrolled per course.</p>
                            </div>
                        </div>

                        {/* Visual SVG bar graphs */}
                        <div className="space-y-4 pt-2">
                            {courses.map((course) => {
                                const maxEnrollments = Math.max(...courses.map(c => c.enrollments_count), 1);
                                const percentage = (course.enrollments_count / maxEnrollments) * 100;
                                
                                return (
                                    <div key={course.id} className="space-y-2">
                                        <div className="flex justify-between text-xs font-semibold">
                                            <span className="text-gray-300 truncate max-w-[12rem]">{course.title}</span>
                                            <span className="text-indigo-400 font-bold">{course.enrollments_count} students</span>
                                        </div>
                                        <div className="h-3 w-full bg-gray-900 rounded-full overflow-hidden border border-gray-850">
                                            <div 
                                                className="h-full bg-gradient-to-r from-indigo-500 via-indigo-600 to-purple-650 rounded-full transition-all duration-1000"
                                                style={{ width: `${percentage}%` }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Quick summary stats info */}
                        <div className="pt-4 border-t border-gray-900 grid grid-cols-2 gap-4 text-center">
                            <div className="bg-[#0d1323] p-3 rounded-xl border border-gray-850">
                                <span className="block text-[9px] text-gray-500 uppercase tracking-wider font-semibold">Most Popular</span>
                                <span className="text-[10px] text-white font-bold block mt-1 truncate">
                                    {courses.reduce((prev, current) => (prev.enrollments_count > current.enrollments_count) ? prev : current).title}
                                </span>
                            </div>
                            <div className="bg-[#0d1323] p-3 rounded-xl border border-gray-850">
                                <span className="block text-[9px] text-gray-500 uppercase tracking-wider font-semibold">Average Class</span>
                                <span className="text-[10px] text-white font-bold block mt-1">
                                    {Math.round(courses.reduce((sum, c) => sum + c.enrollments_count, 0) / courses.length)} students
                                </span>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
