import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { 
    LayoutDashboard, 
    BookOpen, 
    Settings, 
    ShieldAlert, 
    PlusCircle, 
    LogOut, 
    Bell, 
    Menu, 
    X,
    User,
    Check
} from 'lucide-react';

interface Notification {
    id: number;
    title: string;
    message: string;
    type: string;
    read_at: string | null;
    created_at: string;
}

export const AppLayout = ({ children }: { children: React.ReactNode }) => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
    const [userDropdownOpen, setUserDropdownOpen] = useState(false);
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);

    const fetchNotifications = async () => {
        if (!user) return;
        try {
            const dashboardRes = await api.get('/api/student/dashboard');
            const notifs = dashboardRes.data.notifications || [];
            setNotifications(notifs);
            setUnreadCount(notifs.filter((n: Notification) => !n.read_at).length);
        } catch (err) {
            console.error('Error fetching notifications', err);
        }
    };

    useEffect(() => {
        fetchNotifications();
        const interval = setInterval(fetchNotifications, 20000); // refresh every 20s
        return () => clearInterval(interval);
    }, [user]);

    const handleMarkAsRead = async () => {
        try {
            await api.post('/notifications/read');
            setUnreadCount(0);
            setNotifications(prev => prev.map(n => ({ ...n, read_at: new Date().toISOString() })));
        } catch (err) {
            console.error(err);
        }
    };

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    if (!user) return null;

    // Navigation Links based on Roles
    const navItems = [
        {
            name: 'Dashboard',
            path: user.role === 'admin' ? '/admin' : (user.role === 'instructor' ? '/instructor' : '/dashboard'),
            icon: LayoutDashboard,
            roles: ['student', 'instructor', 'admin']
        },
        {
            name: 'Browse Courses',
            path: '/catalog',
            icon: BookOpen,
            roles: ['student', 'instructor', 'admin']
        },
        {
            name: 'Create Course',
            path: '/instructor/courses/new',
            icon: PlusCircle,
            roles: ['instructor']
        },
        {
            name: 'Admin Panel',
            path: '/admin',
            icon: ShieldAlert,
            roles: ['admin']
        },
        {
            name: 'Profile Settings',
            path: '/settings',
            icon: Settings,
            roles: ['student', 'instructor', 'admin']
        }
    ];

    const activeNav = navItems.filter(item => item.roles.includes(user.role));

    return (
        <div className="flex h-screen bg-[#070b13] overflow-hidden text-gray-200">
            {/* Sidebar Desktop */}
            <aside className="hidden md:flex md:flex-shrink-0 w-64 bg-[#0a0e1a] border-r border-gray-800 flex-col">
                <div className="flex items-center h-16 px-6 border-b border-gray-800">
                    <Link to="/" className="flex items-center space-x-3">
                        <div className="h-9 w-9 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-white shadow-lg shadow-indigo-500/20">
                            SH
                        </div>
                        <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                            Skill<span className="text-indigo-400">Hub</span>
                        </span>
                    </Link>
                </div>
                
                <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
                    {activeNav.map((item) => {
                        const Icon = item.icon;
                        const isActive = location.pathname === item.path;
                        return (
                            <Link
                                key={item.name}
                                to={item.path}
                                className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 ${
                                    isActive 
                                        ? 'bg-indigo-600/10 text-indigo-400 border-l-4 border-indigo-500 font-medium'
                                        : 'text-gray-400 hover:bg-gray-800/40 hover:text-gray-200'
                                }`}
                            >
                                <Icon className="h-5 w-5" />
                                <span>{item.name}</span>
                            </Link>
                        );
                    })}
                </nav>

                <div className="p-4 border-t border-gray-800">
                    <button 
                        onClick={handleLogout}
                        className="flex items-center space-x-3 w-full px-4 py-3 text-gray-400 hover:text-red-400 hover:bg-red-500/5 rounded-xl transition-colors duration-300"
                    >
                        <LogOut className="h-5 w-5" />
                        <span>Log Out</span>
                    </button>
                </div>
            </aside>

            {/* Mobile Sidebar Modal */}
            {sidebarOpen && (
                <div className="fixed inset-0 z-50 flex md:hidden">
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
                    <div className="relative flex flex-col w-64 max-w-xs bg-[#0a0e1a] border-r border-gray-800 h-full p-6 animate-slide-in">
                        <button 
                            className="absolute top-4 right-4 text-gray-400 hover:text-white"
                            onClick={() => setSidebarOpen(false)}
                        >
                            <X className="h-6 w-6" />
                        </button>
                        <div className="flex items-center space-x-3 mb-8">
                            <div className="h-9 w-9 rounded-lg bg-indigo-500 flex items-center justify-center font-bold text-white">
                                SH
                            </div>
                            <span className="text-xl font-bold text-white">SkillHub</span>
                        </div>
                        <nav className="flex-1 space-y-2">
                            {activeNav.map((item) => {
                                const Icon = item.icon;
                                const isActive = location.pathname === item.path;
                                return (
                                    <Link
                                        key={item.name}
                                        to={item.path}
                                        onClick={() => setSidebarOpen(false)}
                                        className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 ${
                                            isActive 
                                                ? 'bg-indigo-600/10 text-indigo-400 border-l-4 border-indigo-500 font-medium'
                                                : 'text-gray-400 hover:bg-gray-800/40 hover:text-gray-200'
                                        }`}
                                    >
                                        <Icon className="h-5 w-5" />
                                        <span>{item.name}</span>
                                    </Link>
                                );
                            })}
                        </nav>
                        <button 
                            onClick={handleLogout}
                            className="flex items-center space-x-3 w-full px-4 py-3 mt-auto text-gray-400 hover:text-red-400 hover:bg-red-500/5 rounded-xl transition-colors duration-300"
                        >
                            <LogOut className="h-5 w-5" />
                            <span>Log Out</span>
                        </button>
                    </div>
                </div>
            )}

            {/* Main Content Area */}
            <div className="flex flex-col flex-1 h-screen overflow-hidden">
                {/* Header Navbar */}
                <header className="flex items-center justify-between h-16 px-6 bg-[#070b13]/80 border-b border-gray-800 backdrop-blur-md z-40">
                    <div className="flex items-center space-x-3 md:hidden">
                        <button 
                            className="text-gray-400 hover:text-white"
                            onClick={() => setSidebarOpen(true)}
                        >
                            <Menu className="h-6 w-6" />
                        </button>
                        <span className="text-lg font-bold text-white">SkillHub</span>
                    </div>

                    {/* Desktop header left spacing */}
                    <div className="hidden md:block">
                        <span className="text-sm text-gray-400">
                            Welcome back, <strong className="text-gray-200">{user.name}</strong>
                        </span>
                    </div>

                    <div className="flex items-center space-x-4">
                        {/* Notifications Bell */}
                        <div className="relative">
                            <button 
                                onClick={() => {
                                    setNotifDropdownOpen(!notifDropdownOpen);
                                    setUserDropdownOpen(false);
                                    if (!notifDropdownOpen && unreadCount > 0) {
                                        handleMarkAsRead();
                                    }
                                }}
                                className="p-2 text-gray-400 hover:text-indigo-400 hover:bg-gray-800/40 rounded-xl transition-colors duration-300 focus:outline-none"
                            >
                                <Bell className="h-5 w-5" />
                                {unreadCount > 0 && (
                                    <span className="absolute top-1 right-1 h-2.5 w-2.5 rounded-full bg-indigo-500 animate-pulse" />
                                )}
                            </button>

                            {/* Notifications Dropdown Panel */}
                            {notifDropdownOpen && (
                                <div className="absolute right-0 mt-3 w-80 bg-[#0c1222] border border-gray-800 rounded-2xl shadow-2xl py-2 z-50">
                                    <div className="px-4 py-2 border-b border-gray-800 flex justify-between items-center">
                                        <span className="font-semibold text-white">Notifications</span>
                                        {unreadCount > 0 && (
                                            <span className="text-xs bg-indigo-600/20 text-indigo-400 px-2 py-0.5 rounded-full">
                                                {unreadCount} New
                                            </span>
                                        )}
                                    </div>
                                    <div className="max-h-72 overflow-y-auto">
                                        {notifications.length === 0 ? (
                                            <div className="px-4 py-6 text-center text-sm text-gray-500">
                                                No new notifications
                                            </div>
                                        ) : (
                                            notifications.map((notif) => (
                                                <div 
                                                    key={notif.id} 
                                                    className={`px-4 py-3 border-b border-gray-900/50 hover:bg-gray-800/20 transition-colors ${
                                                        !notif.read_at ? 'bg-indigo-600/5' : ''
                                                    }`}
                                                >
                                                    <div className="flex justify-between items-start">
                                                        <p className="text-sm font-medium text-gray-200">{notif.title}</p>
                                                        {!notif.read_at && <span className="h-2 w-2 rounded-full bg-indigo-500 mt-1.5" />}
                                                    </div>
                                                    <p className="text-xs text-gray-400 mt-1 leading-relaxed">{notif.message}</p>
                                                    <span className="text-[10px] text-gray-500 mt-1 block">
                                                        {new Date(notif.created_at).toLocaleDateString()}
                                                    </span>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Profile Dropdown */}
                        <div className="relative">
                            <button 
                                onClick={() => {
                                    setUserDropdownOpen(!userDropdownOpen);
                                    setNotifDropdownOpen(false);
                                }}
                                className="flex items-center space-x-3 p-1 bg-gray-800/20 hover:bg-gray-800/40 rounded-xl border border-gray-800 transition-colors focus:outline-none"
                            >
                                <img 
                                    src={user.profile_photo_path || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=4f46e5&color=fff`} 
                                    alt="avatar" 
                                    className="h-8 w-8 rounded-lg object-cover"
                                />
                                <span className="hidden md:block text-xs font-semibold px-1 py-0.5 rounded uppercase bg-indigo-950 text-indigo-400 border border-indigo-900">
                                    {user.role}
                                </span>
                            </button>

                            {userDropdownOpen && (
                                <div className="absolute right-0 mt-3 w-56 bg-[#0c1222] border border-gray-800 rounded-2xl shadow-2xl py-2 z-50">
                                    <div className="px-4 py-3 border-b border-gray-800">
                                        <p className="text-sm font-semibold text-white">{user.name}</p>
                                        <p className="text-xs text-gray-400 truncate">{user.email}</p>
                                    </div>
                                    <Link 
                                        to="/settings" 
                                        onClick={() => setUserDropdownOpen(false)}
                                        className="flex items-center space-x-2 px-4 py-2.5 text-sm text-gray-400 hover:text-white hover:bg-gray-800/30 transition-colors"
                                    >
                                        <Settings className="h-4 w-4" />
                                        <span>Settings</span>
                                    </Link>
                                    <button 
                                        onClick={handleLogout}
                                        className="flex items-center space-x-2 w-full text-left px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/5 transition-colors border-t border-gray-800/50"
                                    >
                                        <LogOut className="h-4 w-4" />
                                        <span>Log Out</span>
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                {/* Dashboard Scrollable Body */}
                <main className="flex-1 overflow-y-auto p-6 md:p-8 bg-[#070b13]">
                    {children}
                </main>
            </div>
        </div>
    );
};
