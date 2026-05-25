import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { 
    BookOpen, 
    Bookmark, 
    Award, 
    Bell, 
    Play, 
    Calendar,
    ArrowRight,
    X,
    Sparkles,
    Clock,
    Activity
} from 'lucide-react';

interface Enrollment {
    id: number;
    course_id: number;
    progress_percent: number;
    completed_at: string | null;
    created_at: string;
    course: {
        title: string;
        slug: string;
        thumbnail_path: string;
        level: string;
        category?: { name: string };
        instructor?: { name: string };
    };
}

interface BookmarkItem {
    id: number;
    course: {
        title: string;
        slug: string;
        thumbnail_path: string;
        level: string;
        category?: { name: string };
        instructor?: { name: string };
    };
}

interface Certificate {
    id: number;
    certificate_code: string;
    issued_at: string;
    course: {
        title: string;
    };
}

export const StudentDashboard: React.FC = () => {
    const { user } = useAuth();
    const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
    const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
    const [certificates, setCertificates] = useState<Certificate[]>([]);
    const [timeline, setTimeline] = useState<any[]>([]);
    const [recommendations, setRecommendations] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedCertificate, setSelectedCertificate] = useState<Certificate | null>(null);

    const fetchDashboardData = async () => {
        try {
            const res = await api.get('/api/student/dashboard');
            setEnrollments(res.data.enrollments || []);
            setBookmarks(res.data.bookmarks || []);
            setCertificates(res.data.certificates || []);
            setTimeline(res.data.timeline || []);
            setRecommendations(res.data.recommendations || []);
        } catch (err) {
            console.error('Error fetching student dashboard', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[50vh]">
                <div className="h-8 w-8 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
            </div>
        );
    }

    const completedCount = enrollments.filter(e => e.completed_at).length;

    // Find course where progress is in progress or not started
    const activeLearning = enrollments.find(e => e.progress_percent > 0 && e.progress_percent < 100) || 
                          enrollments.find(e => e.progress_percent === 0) || 
                          enrollments[0];

    return (
        <div className="space-y-8 max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold tracking-tight text-white">Student Dashboard</h1>
                    <p className="text-sm text-gray-400 mt-1">Track your learning progress, bookmarks, and achievements.</p>
                </div>
                <div className="text-xs text-gray-500 font-semibold bg-gray-900 border border-gray-800 px-4 py-2 rounded-xl w-fit">
                    Active Session: <span className="text-indigo-400">{user?.name}</span>
                </div>
            </div>

            {/* Statistics Row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-[#0a0e1a]/80 border border-gray-800 p-6 rounded-2xl flex items-center space-x-4 shadow-xl hover:border-gray-700 transition-all duration-300">
                    <div className="p-3 bg-indigo-500/10 rounded-xl text-indigo-400">
                        <BookOpen className="h-6 w-6" />
                    </div>
                    <div>
                        <span className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">Enrolled</span>
                        <span className="text-2xl font-bold text-white mt-1 block">{enrollments.length}</span>
                    </div>
                </div>

                <div className="bg-[#0a0e1a]/80 border border-gray-800 p-6 rounded-2xl flex items-center space-x-4 shadow-xl hover:border-gray-700 transition-all duration-300">
                    <div className="p-3 bg-green-500/10 rounded-xl text-green-400">
                        <Award className="h-6 w-6" />
                    </div>
                    <div>
                        <span className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">Completed</span>
                        <span className="text-2xl font-bold text-white mt-1 block">{completedCount}</span>
                    </div>
                </div>

                <div className="bg-[#0a0e1a]/80 border border-gray-800 p-6 rounded-2xl flex items-center space-x-4 shadow-xl hover:border-gray-700 transition-all duration-300">
                    <div className="p-3 bg-purple-500/10 rounded-xl text-purple-400">
                        <Bookmark className="h-6 w-6" />
                    </div>
                    <div>
                        <span className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">Bookmarks</span>
                        <span className="text-2xl font-bold text-white mt-1 block">{bookmarks.length}</span>
                    </div>
                </div>

                <div className="bg-[#0a0e1a]/80 border border-gray-800 p-6 rounded-2xl flex items-center space-x-4 shadow-xl hover:border-gray-700 transition-all duration-300">
                    <div className="p-3 bg-amber-500/10 rounded-xl text-amber-400">
                        <Award className="h-6 w-6" />
                    </div>
                    <div>
                        <span className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">Certificates</span>
                        <span className="text-2xl font-bold text-white mt-1 block">{certificates.length}</span>
                    </div>
                </div>
            </div>

            {/* Welcome & Continue Learning Glassmorphism Panel */}
            {activeLearning && (
                <div className="relative overflow-hidden rounded-3xl border border-indigo-500/20 bg-gradient-to-r from-[#0d1527]/90 via-[#120e25]/80 to-[#070b13]/90 backdrop-blur-xl p-6 md:p-8 shadow-2xl flex flex-col md:flex-row items-center gap-6">
                    {/* Background glow effects */}
                    <div className="absolute -right-16 -top-16 w-48 h-48 bg-purple-500/10 rounded-full blur-[80px] pointer-events-none" />
                    <div className="absolute -left-16 -bottom-16 w-48 h-48 bg-indigo-500/10 rounded-full blur-[80px] pointer-events-none" />

                    <div className="w-full md:w-48 h-28 md:h-32 rounded-2xl overflow-hidden flex-shrink-0 bg-gray-900 border border-gray-800 shadow-md">
                        <img
                            src={activeLearning.course.thumbnail_path}
                            alt={activeLearning.course.title}
                            className="w-full h-full object-cover"
                        />
                    </div>

                    <div className="flex-1 space-y-3 text-center md:text-left w-full">
                        <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                            <span className="bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 text-[9px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                                Continue Learning
                            </span>
                            <span className="text-[10px] text-gray-400 font-semibold capitalize">
                                {activeLearning.course.level} Level
                            </span>
                        </div>
                        <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight leading-tight">
                            {activeLearning.course.title}
                        </h2>
                        <p className="text-xs text-gray-400">
                            Instructor: <span className="text-indigo-400 font-medium">{activeLearning.course.instructor?.name}</span>
                        </p>
                        
                        {/* Progress */}
                        <div className="space-y-1.5 max-w-md w-full">
                            <div className="flex justify-between text-[11px] font-medium">
                                <span className="text-gray-400">Course Progress</span>
                                <span className="text-indigo-300 font-semibold">{activeLearning.progress_percent}% Complete</span>
                            </div>
                            <div className="h-1.5 w-full bg-gray-800/80 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-full transition-all duration-700"
                                    style={{ width: `${activeLearning.progress_percent}%` }}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="flex-shrink-0 w-full md:w-auto">
                        <Link
                            to={`/courses/${activeLearning.course.slug}/lessons`}
                            className="w-full md:w-auto inline-flex items-center justify-center space-x-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-650 hover:to-purple-750 text-white text-xs font-bold py-3 px-6 rounded-xl transition-all duration-300 shadow-lg shadow-indigo-500/20 hover:scale-[1.02] cursor-pointer"
                        >
                            <Play className="h-4 w-4 fill-current" />
                            <span>Resume Lecture</span>
                        </Link>
                    </div>
                </div>
            )}

            {/* AI Skill Recommendations */}
            {recommendations.length > 0 && (
                <div className="bg-gradient-to-r from-indigo-950/20 to-purple-950/20 border border-indigo-900/45 rounded-3xl p-6 md:p-8 shadow-xl space-y-6">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center space-x-3">
                            <div className="p-2 bg-indigo-500/10 rounded-xl text-indigo-400">
                                <Sparkles className="h-6 w-6 text-indigo-300 animate-pulse" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-white">AI Skill Recommendations</h2>
                                <p className="text-xs text-gray-400 mt-1">Personalized pathways based on your skill interests and active learning path.</p>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {recommendations.map(({ course, reason }) => (
                            <div key={course.id} className="bg-[#080d19]/80 border border-gray-800/80 rounded-2xl overflow-hidden shadow-lg hover:border-indigo-500/30 hover:shadow-indigo-500/5 transition-all duration-300 group flex flex-col justify-between">
                                <div className="relative h-32 bg-gray-900 overflow-hidden">
                                    <img 
                                        src={course.thumbnail_path} 
                                        alt={course.title}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-550"
                                    />
                                    {course.category && (
                                        <span className="absolute top-3 left-3 bg-indigo-950/90 backdrop-blur-sm text-indigo-300 border border-indigo-900/60 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                                            {course.category.name}
                                        </span>
                                    )}
                                </div>
                                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                                    <div>
                                        <div className="flex items-center space-x-1.5 text-[9px] font-semibold text-indigo-400 bg-indigo-950/30 px-2 py-1 rounded w-fit border border-indigo-900/20 mb-2">
                                            <Sparkles className="h-3 w-3" />
                                            <span>{reason}</span>
                                        </div>
                                        <h3 className="text-sm font-bold text-white line-clamp-2 mt-1 leading-tight group-hover:text-indigo-400 transition-colors">
                                            {course.title}
                                        </h3>
                                    </div>
                                    <div className="pt-2 border-t border-gray-900 flex justify-between items-center">
                                        <span className="text-[10px] text-gray-500 capitalize">{course.level}</span>
                                        <Link 
                                            to={`/courses/${course.slug}`}
                                            className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center space-x-1"
                                        >
                                            <span>Explore</span>
                                            <ArrowRight className="h-3 w-3" />
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Main Grid: Enrolled Courses & Bookmarks */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Enrolled Courses */}
                <div className="lg:col-span-2 space-y-6">
                    <h2 className="text-xl font-bold text-white">Your Courses</h2>
                    {enrollments.length === 0 ? (
                        <div className="bg-[#0a0e1a]/40 border border-gray-800/50 p-12 text-center rounded-2xl">
                            <BookOpen className="h-10 w-10 text-gray-600 mx-auto mb-4" />
                            <p className="text-gray-400 mb-4">You are not enrolled in any courses yet.</p>
                            <Link 
                                to="/catalog" 
                                className="inline-flex items-center space-x-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-medium shadow-lg shadow-indigo-500/10 hover:opacity-90 transition-opacity cursor-pointer"
                            >
                                <span>Browse Catalog</span>
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {enrollments.map((enrollment) => (
                                <div key={enrollment.id} className="bg-[#0a0e1a]/80 border border-gray-800 rounded-2xl overflow-hidden shadow-xl hover:border-gray-700 transition-all duration-300 group">
                                    <div className="relative h-44 bg-gray-900 overflow-hidden">
                                        <img 
                                            src={enrollment.course.thumbnail_path} 
                                            alt={enrollment.course.title}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-550"
                                        />
                                        {enrollment.course.category && (
                                            <span className="absolute top-4 left-4 bg-indigo-950/80 backdrop-blur-md text-indigo-400 border border-indigo-900/50 text-[11px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                                                {enrollment.course.category.name}
                                            </span>
                                        )}
                                    </div>
                                    <div className="p-5 space-y-4">
                                        <div>
                                            <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider">{enrollment.course.level}</span>
                                            <h3 className="text-md font-bold text-white mt-1 line-clamp-1 group-hover:text-indigo-400 transition-colors">
                                                {enrollment.course.title}
                                            </h3>
                                            <span className="text-xs text-gray-500 mt-1 block">by {enrollment.course.instructor?.name}</span>
                                        </div>

                                        {/* Progress */}
                                        <div className="space-y-2">
                                            <div className="flex justify-between text-xs font-semibold">
                                                <span className="text-gray-400">Progress</span>
                                                <span className="text-white">{enrollment.progress_percent}%</span>
                                            </div>
                                            <div className="h-2 w-full bg-gray-800 rounded-full overflow-hidden">
                                                <div 
                                                    className="h-full bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full transition-all duration-500"
                                                    style={{ width: `${enrollment.progress_percent}%` }}
                                                />
                                            </div>
                                        </div>

                                        <div className="pt-2">
                                            <Link 
                                                to={`/courses/${enrollment.course.slug}/lessons`}
                                                className="w-full flex items-center justify-center space-x-2 bg-gray-850 hover:bg-indigo-650 border border-gray-850 hover:border-indigo-600 text-sm font-semibold py-2.5 rounded-xl transition-all duration-300 hover:shadow-lg hover:shadow-indigo-500/10 cursor-pointer"
                                            >
                                                <Play className="h-4 w-4 fill-current" />
                                                <span>{enrollment.progress_percent > 0 ? 'Resume Lessons' : 'Start Learning'}</span>
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Sidebar Column: Bookmarks & Certificates */}
                <div className="space-y-8">
                    {/* Activity Timeline */}
                    <div className="bg-[#0a0e1a]/80 border border-gray-800 p-6 rounded-3xl shadow-xl space-y-4">
                        <h2 className="text-lg font-bold text-white flex items-center space-x-2">
                            <Activity className="h-5 w-5 text-indigo-400" />
                            <span>Activity Feed</span>
                        </h2>

                        {timeline.length === 0 ? (
                            <p className="text-xs text-gray-500 py-2">No activity logged yet. Join discussion threads or complete lectures to start tracking.</p>
                        ) : (
                            <div className="relative pl-4 border-l border-gray-800 space-y-5">
                                {timeline.map((act) => {
                                    let dotColor = 'bg-gray-500';
                                    if (act.type === 'enrollment') dotColor = 'bg-indigo-500';
                                    if (act.type === 'completion') dotColor = 'bg-green-500';
                                    if (act.type === 'certificate') dotColor = 'bg-amber-500 animate-pulse';
                                    if (act.type === 'quiz') dotColor = act.title.includes('Passed') ? 'bg-emerald-500' : 'bg-rose-500';
                                    if (act.type === 'review') dotColor = 'bg-yellow-500';
                                    if (act.type === 'comment') dotColor = 'bg-purple-500';

                                    return (
                                        <div key={act.id} className="relative text-xs">
                                            {/* timeline bullet */}
                                            <div className={`absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full ${dotColor} ring-4 ring-[#0a0e1a]`} />
                                            <div>
                                                <span className="block font-bold text-white leading-tight">{act.title}</span>
                                                <span className="block text-gray-400 mt-0.5 leading-snug">{act.description}</span>
                                                <span className="block text-[10px] text-gray-500 mt-1 flex items-center">
                                                    <Clock className="h-3 w-3 mr-1" />
                                                    {new Date(act.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Bookmarks */}
                    <div className="bg-[#0a0e1a]/80 border border-gray-800 p-6 rounded-3xl shadow-xl space-y-4">
                        <h2 className="text-lg font-bold text-white flex items-center space-x-2">
                            <Bookmark className="h-5 w-5 text-indigo-400" />
                            <span>Bookmarks</span>
                        </h2>
                        
                        {bookmarks.length === 0 ? (
                            <p className="text-xs text-gray-500 py-2">No bookmarked courses. Save some from the catalog.</p>
                        ) : (
                            <div className="space-y-4">
                                {bookmarks.map((bookmark) => (
                                    <Link 
                                        key={bookmark.id}
                                        to={`/courses/${bookmark.course.slug}`}
                                        className="flex space-x-3 p-2 rounded-xl hover:bg-gray-800/20 border border-transparent hover:border-gray-800/80 transition-all duration-300 group"
                                    >
                                        <img 
                                            src={bookmark.course.thumbnail_path} 
                                            alt={bookmark.course.title}
                                            className="w-14 h-14 object-cover rounded-lg"
                                        />
                                        <div className="flex-1 min-w-0">
                                            <p className="text-xs font-bold text-white truncate group-hover:text-indigo-400 transition-colors">
                                                {bookmark.course.title}
                                            </p>
                                            <span className="text-[10px] text-gray-500 block mt-0.5">by {bookmark.course.instructor?.name}</span>
                                            <span className="text-[9px] text-indigo-400 font-bold uppercase tracking-wider mt-1 inline-block">
                                                {bookmark.course.level}
                                            </span>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Certificates */}
                    <div className="bg-[#0a0e1a]/80 border border-gray-800 p-6 rounded-3xl shadow-xl space-y-4">
                        <h2 className="text-lg font-bold text-white flex items-center space-x-2">
                            <Award className="h-5 w-5 text-indigo-400" />
                            <span>Certificates</span>
                        </h2>

                        {certificates.length === 0 ? (
                            <p className="text-xs text-gray-500 py-2">No certificates issued yet. Complete a course with 100% progress.</p>
                        ) : (
                            <div className="space-y-3">
                                {certificates.map((cert) => (
                                    <div 
                                        key={cert.id}
                                        onClick={() => setSelectedCertificate(cert)}
                                        className="p-3 border border-indigo-950 bg-indigo-950/20 rounded-xl flex justify-between items-center cursor-pointer hover:border-indigo-500 transition-all duration-300"
                                    >
                                        <div className="min-w-0">
                                            <p className="text-xs font-bold text-white truncate">{cert.course.title}</p>
                                            <span className="text-[10px] text-indigo-400 block mt-1">Code: {cert.certificate_code}</span>
                                        </div>
                                        <Award className="h-5 w-5 text-indigo-400 flex-shrink-0 ml-3" />
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Certificate Modal */}
            {selectedCertificate && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-black/80 backdrop-blur-md" onClick={() => setSelectedCertificate(null)} />
                    <div className="bg-[#0a0e1a] border-2 border-indigo-500/30 p-8 md:p-12 rounded-3xl max-w-2xl w-full shadow-2xl relative z-10 text-center space-y-8 animate-scale-in">
                        <button 
                            className="absolute top-4 right-4 text-gray-400 hover:text-white bg-transparent border-0 cursor-pointer"
                            onClick={() => setSelectedCertificate(null)}
                        >
                            <X className="h-6 w-6" />
                        </button>
                        
                        <div className="space-y-3">
                            <div className="inline-flex h-16 w-16 bg-indigo-500/10 rounded-full items-center justify-center text-indigo-400 mb-2">
                                <Award className="h-10 w-10" />
                            </div>
                            <h2 className="text-2xl md:text-3xl font-extrabold text-white">Certificate of Completion</h2>
                            <p className="text-sm text-gray-400">This is proudly presented to</p>
                        </div>

                        <div className="border-y border-gray-800 py-6">
                            <span className="text-2xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent block">
                                {user?.name || 'Jane Student'}
                            </span>
                            <p className="text-xs text-gray-500 mt-2">for successfully completing the coursework for</p>
                            <span className="text-lg font-bold text-white mt-2 block">
                                {selectedCertificate.course.title}
                            </span>
                        </div>

                        <div className="flex justify-between items-center text-xs text-gray-500">
                            <div className="text-left">
                                <span className="block text-[10px] uppercase tracking-wider text-gray-600">Verification Code</span>
                                <span className="text-indigo-400 font-mono mt-1 block">{selectedCertificate.certificate_code}</span>
                            </div>
                            <div className="text-right">
                                <span className="block text-[10px] uppercase tracking-wider text-gray-600">Date Issued</span>
                                <span className="text-white mt-1 block">{new Date(selectedCertificate.issued_at).toLocaleDateString()}</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
