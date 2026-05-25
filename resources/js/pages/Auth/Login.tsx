import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ArrowLeft, Mail, Key, Lock } from 'lucide-react';

export const Login: React.FC = () => {
    const { login } = useAuth();
    const { showToast } = useToast();
    const navigate = useNavigate();
    
    // Login form states
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    // Forgot Password simulation states
    const [forgotPasswordMode, setForgotPasswordMode] = useState(false);
    const [forgotPasswordStep, setForgotPasswordStep] = useState<1 | 2 | 3>(1);
    const [resetEmail, setResetEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmNewPassword, setConfirmNewPassword] = useState('');
    const [forgotPasswordLoading, setForgotPasswordLoading] = useState(false);
    const [forgotPasswordError, setForgotPasswordError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setLoading(true);

        try {
            const user = await login({ email, password });
            showToast(`Welcome back, ${user.name}!`, 'success');
            // Redirect based on role
            if (user.role === 'admin') {
                navigate('/admin');
            } else if (user.role === 'instructor') {
                navigate('/instructor');
            } else {
                navigate('/dashboard');
            }
        } catch (err: any) {
            console.error(err);
            let errMsg = 'Failed to log in. Please check your credentials.';
            if (err.response && err.response.data) {
                const data = err.response.data;
                if (data.errors) {
                    errMsg = Object.values(data.errors).flat()[0] as string;
                } else if (data.message) {
                    errMsg = data.message;
                }
            }
            setError(errMsg);
            showToast(errMsg, 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleForgotPasswordSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setForgotPasswordError(null);
        setForgotPasswordLoading(true);

        // Simulate network latency
        await new Promise((resolve) => setTimeout(resolve, 800));

        if (forgotPasswordStep === 1) {
            if (!resetEmail || !resetEmail.includes('@')) {
                setForgotPasswordError('Please enter a valid email address.');
                showToast('Please enter a valid email address.', 'error');
                setForgotPasswordLoading(false);
                return;
            }
            showToast('Simulated OTP code sent! Use 123456.', 'info');
            setForgotPasswordStep(2);
            setForgotPasswordLoading(false);
        } else if (forgotPasswordStep === 2) {
            if (otp !== '123456') {
                setForgotPasswordError('Invalid OTP. Use the code 123456.');
                showToast('Invalid OTP. Use the code 123456.', 'error');
                setForgotPasswordLoading(false);
                return;
            }
            showToast('OTP verified. Set your new password.', 'success');
            setForgotPasswordStep(3);
            setForgotPasswordLoading(false);
        } else if (forgotPasswordStep === 3) {
            if (newPassword.length < 8) {
                setForgotPasswordError('Password must be at least 8 characters.');
                showToast('Password must be at least 8 characters.', 'error');
                setForgotPasswordLoading(false);
                return;
            }
            if (newPassword !== confirmNewPassword) {
                setForgotPasswordError('Passwords do not match.');
                showToast('Passwords do not match.', 'error');
                setForgotPasswordLoading(false);
                return;
            }
            showToast('Password reset successfully! Please sign in.', 'success');
            // Reset state and exit forgot password mode
            setForgotPasswordMode(false);
            setForgotPasswordStep(1);
            setResetEmail('');
            setOtp('');
            setNewPassword('');
            setConfirmNewPassword('');
            setForgotPasswordLoading(false);
        }
    };

    const renderForgotPasswordContent = () => {
        return (
            <div>
                <button
                    onClick={() => {
                        setForgotPasswordMode(false);
                        setForgotPasswordStep(1);
                        setForgotPasswordError(null);
                    }}
                    className="inline-flex items-center text-sm text-gray-400 hover:text-indigo-400 mb-6 transition-colors duration-250 bg-transparent border-0 cursor-pointer"
                >
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back to Sign In
                </button>

                <div className="text-center mb-8">
                    <h2 className="text-2xl font-bold tracking-tight text-white">Reset Password</h2>
                    <p className="text-sm text-gray-400 mt-2">
                        {forgotPasswordStep === 1 && "Enter your email to receive a recovery code"}
                        {forgotPasswordStep === 2 && "Enter the 6-digit simulated OTP sent to your email"}
                        {forgotPasswordStep === 3 && "Create a secure new password for your account"}
                    </p>
                </div>

                {forgotPasswordError && (
                    <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-xl mb-6 font-medium">
                        {forgotPasswordError}
                    </div>
                )}

                <form onSubmit={handleForgotPasswordSubmit} className="space-y-5">
                    {forgotPasswordStep === 1 && (
                        <div>
                            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                                Email Address
                            </label>
                            <div className="relative">
                                <Mail className="absolute left-4 top-3.5 h-4.5 w-4.5 text-gray-500" />
                                <input
                                    type="email"
                                    required
                                    value={resetEmail}
                                    onChange={(e) => setResetEmail(e.target.value)}
                                    placeholder="you@example.com"
                                    className="w-full bg-[#0d1323] border border-gray-800 rounded-xl pl-12 pr-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 transition-all duration-300"
                                />
                            </div>
                        </div>
                    )}

                    {forgotPasswordStep === 2 && (
                        <div>
                            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                                One-Time Passcode
                            </label>
                            <div className="relative">
                                <Key className="absolute left-4 top-3.5 h-4.5 w-4.5 text-gray-500" />
                                <input
                                    type="text"
                                    required
                                    maxLength={6}
                                    value={otp}
                                    onChange={(e) => setOtp(e.target.value)}
                                    placeholder="123456"
                                    className="w-full bg-[#0d1323] border border-gray-800 rounded-xl pl-12 pr-4 py-3 text-sm text-white placeholder-gray-600 tracking-widest text-center font-bold focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 transition-all duration-300"
                                />
                            </div>
                            <p className="text-xs text-indigo-400/80 mt-2 text-center">
                                * Simulated OTP Code: <span className="font-bold underline">123456</span>
                            </p>
                        </div>
                    )}

                    {forgotPasswordStep === 3 && (
                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                                    New Password
                                </label>
                                <div className="relative">
                                    <Lock className="absolute left-4 top-3.5 h-4.5 w-4.5 text-gray-500" />
                                    <input
                                        type="password"
                                        required
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        placeholder="••••••••"
                                        className="w-full bg-[#0d1323] border border-gray-800 rounded-xl pl-12 pr-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 transition-all duration-300"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                                    Confirm New Password
                                </label>
                                <div className="relative">
                                    <Lock className="absolute left-4 top-3.5 h-4.5 w-4.5 text-gray-500" />
                                    <input
                                        type="password"
                                        required
                                        value={confirmNewPassword}
                                        onChange={(e) => setConfirmNewPassword(e.target.value)}
                                        placeholder="••••••••"
                                        className="w-full bg-[#0d1323] border border-gray-800 rounded-xl pl-12 pr-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 transition-all duration-300"
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={forgotPasswordLoading}
                        className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold py-3 px-4 rounded-xl shadow-lg shadow-indigo-500/25 hover:opacity-90 focus:outline-none transition-all duration-300 flex items-center justify-center cursor-pointer"
                    >
                        {forgotPasswordLoading ? (
                            <span className="flex items-center space-x-2">
                                <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                <span>Processing...</span>
                            </span>
                        ) : (
                            forgotPasswordStep === 1 ? 'Send Code' :
                            forgotPasswordStep === 2 ? 'Verify Code' : 'Update Password'
                        )}
                    </button>
                </form>
            </div>
        );
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#070b13] relative overflow-hidden px-4">
            {/* Background gradients */}
            <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[35rem] h-[35rem] bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none" />
            <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-[30rem] h-[30rem] bg-purple-500/10 rounded-full blur-[100px] pointer-events-none" />

            <div className="w-full max-w-md bg-[#0a0e1a]/80 backdrop-blur-xl border border-gray-800 p-8 rounded-3xl shadow-2xl relative z-10">
                {forgotPasswordMode ? (
                    renderForgotPasswordContent()
                ) : (
                    <>
                        <div className="text-center mb-8">
                            <div className="inline-flex h-12 w-12 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 items-center justify-center font-bold text-white shadow-xl shadow-indigo-500/10 text-xl mb-4">
                                SH
                            </div>
                            <h2 className="text-3xl font-extrabold tracking-tight text-white">Welcome Back</h2>
                            <p className="text-sm text-gray-400 mt-2">Sign in to your SkillHub SaaS account</p>
                        </div>

                        {error && (
                            <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-xl mb-6 font-medium">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-5">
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

                            <div>
                                <div className="flex justify-between items-center mb-2">
                                    <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">
                                        Password
                                    </label>
                                    <button
                                        type="button"
                                        onClick={() => setForgotPasswordMode(true)}
                                        className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold focus:outline-none bg-transparent border-0 cursor-pointer"
                                    >
                                        Forgot Password?
                                    </button>
                                </div>
                                <input
                                    type="password"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full bg-[#0d1323] border border-gray-800 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 transition-all duration-300"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold py-3 px-4 rounded-xl shadow-lg shadow-indigo-500/25 hover:opacity-90 focus:outline-none transition-all duration-300 flex items-center justify-center cursor-pointer"
                            >
                                {loading ? (
                                    <span className="flex items-center space-x-2">
                                        <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        <span>Authenticating...</span>
                                    </span>
                                ) : (
                                    'Sign In'
                                )}
                            </button>
                        </form>

                        <div className="mt-8 text-center border-t border-gray-900 pt-6">
                            <p className="text-sm text-gray-400">
                                Don't have an account?{' '}
                                <Link to="/register" className="text-indigo-400 font-semibold hover:underline">
                                    Register now
                                </Link>
                            </p>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

