import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export const Register: React.FC = () => {
    const { register } = useAuth();
    const { showToast } = useToast();
    const navigate = useNavigate();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');
    const [role, setRole] = useState<'student' | 'instructor'>('student');
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        if (password !== passwordConfirmation) {
            setError("Passwords do not match.");
            showToast("Passwords do not match.", "error");
            return;
        }

        setLoading(true);

        try {
            const user = await register({
                name,
                email,
                password,
                password_confirmation: passwordConfirmation,
                role
            });

            showToast(`Welcome to SkillHub, ${user.name}! Your account has been created.`, 'success');

            if (user.role === 'instructor') {
                navigate('/instructor');
            } else {
                navigate('/dashboard');
            }
        } catch (err: any) {
            console.error(err);
            let errMsg = 'Registration failed. Please check your credentials.';
            if (err.response && err.response.data && err.response.data.errors) {
                // Return first validation error
                const errors = err.response.data.errors;
                const firstKey = Object.keys(errors)[0];
                errMsg = errors[firstKey][0];
            } else if (err.response && err.response.data && err.response.data.message) {
                errMsg = err.response.data.message;
            }
            setError(errMsg);
            showToast(errMsg, 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#070b13] relative overflow-hidden px-4 py-12">
            {/* Background gradients */}
            <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[35rem] h-[35rem] bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none" />
            <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-[30rem] h-[30rem] bg-purple-500/10 rounded-full blur-[100px] pointer-events-none" />

            <div className="w-full max-w-lg bg-[#0a0e1a]/80 backdrop-blur-xl border border-gray-800 p-8 rounded-3xl shadow-2xl relative z-10">
                <div className="text-center mb-8">
                    <div className="inline-flex h-12 w-12 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 items-center justify-center font-bold text-white shadow-xl shadow-indigo-500/10 text-xl mb-4">
                        SH
                    </div>
                    <h2 className="text-3xl font-extrabold tracking-tight text-white">Create Account</h2>
                    <p className="text-sm text-gray-400 mt-2">Get started with SkillHub learning SaaS</p>
                </div>

                {error && (
                    <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-xl mb-6">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Role Selector Cards */}
                    <div>
                        <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                            Join SkillHub as a:
                        </label>
                        <div className="grid grid-cols-2 gap-4">
                            <button
                                type="button"
                                onClick={() => setRole('student')}
                                className={`p-4 rounded-xl border text-left transition-all duration-300 ${
                                    role === 'student'
                                        ? 'border-indigo-500 bg-indigo-500/5 text-white'
                                        : 'border-gray-800 bg-[#0d1323]/50 text-gray-400 hover:border-gray-700'
                                }`}
                            >
                                <span className="block font-bold text-sm">Student</span>
                                <span className="block text-xs text-gray-500 mt-1">Enroll and learn new skills</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setRole('instructor')}
                                className={`p-4 rounded-xl border text-left transition-all duration-300 ${
                                    role === 'instructor'
                                        ? 'border-indigo-500 bg-indigo-500/5 text-white'
                                        : 'border-gray-800 bg-[#0d1323]/50 text-gray-400 hover:border-gray-700'
                                }`}
                            >
                                <span className="block font-bold text-sm">Instructor</span>
                                <span className="block text-xs text-gray-500 mt-1">Build courses and teach students</span>
                            </button>
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                            Full Name
                        </label>
                        <input
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="John Doe"
                            className="w-full bg-[#0d1323] border border-gray-800 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 transition-all duration-300"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                            Email Address
                        </label>
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@example.com"
                            className="w-full bg-[#0d1323] border border-gray-800 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 transition-all duration-300"
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                                Password
                            </label>
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                className="w-full bg-[#0d1323] border border-gray-800 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 transition-all duration-300"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                                Confirm Password
                            </label>
                            <input
                                type="password"
                                required
                                value={passwordConfirmation}
                                onChange={(e) => setPasswordConfirmation(e.target.value)}
                                placeholder="••••••••"
                                className="w-full bg-[#0d1323] border border-gray-800 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 transition-all duration-300"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold py-3 px-4 rounded-xl shadow-lg shadow-indigo-500/25 hover:opacity-90 focus:outline-none transition-all duration-300 flex items-center justify-center"
                    >
                        {loading ? (
                            <span className="flex items-center space-x-2">
                                <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                <span>Creating Account...</span>
                            </span>
                        ) : (
                            'Get Started'
                        )}
                    </button>
                </form>

                <div className="mt-8 text-center border-t border-gray-900 pt-6">
                    <p className="text-sm text-gray-400">
                        Already have an account?{' '}
                        <Link to="/login" className="text-indigo-400 font-semibold hover:underline">
                            Sign In
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};
