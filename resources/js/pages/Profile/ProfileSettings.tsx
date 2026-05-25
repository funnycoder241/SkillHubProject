import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { User, Settings, Save, Lock, Image, Upload } from 'lucide-react';

export const ProfileSettings: React.FC = () => {
    const { user, updateUser } = useAuth();

    // Form inputs state
    const [name, setName] = useState(user?.name || '');
    const [bio, setBio] = useState(user?.bio || '');
    const [profilePhotoPath, setProfilePhotoPath] = useState(user?.profile_photo_path || '');
    const [password, setPassword] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');

    // Form status state
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setError(null);
        setSuccess(null);
        setUploading(true);

        const formData = new FormData();
        formData.append('file', file);

        try {
            const res = await api.post('/api/upload', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            setProfilePhotoPath(res.data.url);
            setSuccess('Avatar uploaded successfully! Remember to save settings below to finalize.');
        } catch (err: any) {
            console.error(err);
            setError(err.response?.data?.message || 'Failed to upload avatar.');
        } finally {
            setUploading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setSuccess(null);

        if (password && password !== passwordConfirmation) {
            setError('Passwords do not match.');
            return;
        }

        setLoading(true);

        const payload: any = {
            name,
            bio: bio || undefined,
            profile_photo_path: profilePhotoPath || undefined
        };

        if (password) {
            payload.password = password;
            payload.password_confirmation = passwordConfirmation;
        }

        try {
            const res = await api.put('/api/profile', payload);
            updateUser(res.data.user);
            setSuccess('Profile updated successfully.');
            
            // Reset password fields
            setPassword('');
            setPasswordConfirmation('');
        } catch (err: any) {
            console.error(err);
            if (err.response?.data?.errors) {
                const errors = err.response.data.errors;
                setError(errors[Object.keys(errors)[0]][0]);
            } else {
                setError(err.response?.data?.message || 'Failed to update profile settings.');
            }
        } finally {
            setLoading(false);
        }
    };

    if (!user) return null;

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center space-x-3">
                    <Settings className="h-8 w-8 text-indigo-400" />
                    <span>Profile Settings</span>
                </h1>
                <p className="text-sm text-gray-400 mt-2">Modify your account settings, public biography information, and security preferences.</p>
            </div>

            {success && (
                <div className="bg-green-500/10 border border-green-500/20 text-green-400 text-xs px-4 py-3 rounded-xl">
                    {success}
                </div>
            )}

            {error && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs px-4 py-3 rounded-xl">
                    {error}
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Public profile settings card */}
                <div className="md:col-span-2 bg-[#0a0e1a]/80 border border-gray-800 rounded-3xl p-6 md:p-8 shadow-xl space-y-6">
                    <h2 className="text-base font-bold text-white flex items-center space-x-2 border-b border-gray-900 pb-3">
                        <User className="h-5 w-5 text-indigo-400" />
                        <span>Public Information</span>
                    </h2>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="grid grid-cols-1 gap-5">
                            <div>
                                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Display Name</label>
                                <input
                                    type="text"
                                    required
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full bg-[#0d1323] border border-gray-800 rounded-xl px-4 py-3 text-xs text-white"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Public Biography</label>
                                <textarea
                                    rows={4}
                                    value={bio}
                                    onChange={(e) => setBio(e.target.value)}
                                    placeholder="Tell students or instructors about your backgrounds..."
                                    className="w-full bg-[#0d1323] border border-gray-800 rounded-xl px-4 py-3 text-xs text-white"
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 flex items-center space-x-2">
                                        <Image className="h-4 w-4 text-indigo-400" />
                                        <span>Avatar Image URL</span>
                                    </label>
                                    <input
                                        type="url"
                                        value={profilePhotoPath}
                                        onChange={(e) => setProfilePhotoPath(e.target.value)}
                                        placeholder="https://images.unsplash.com/..."
                                        className="w-full bg-[#0d1323] border border-gray-800 rounded-xl px-4 py-3 text-xs text-white"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 flex items-center space-x-2">
                                        <Upload className="h-4 w-4 text-indigo-400" />
                                        <span>Upload File Directly</span>
                                    </label>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleAvatarUpload}
                                        disabled={uploading}
                                        className="block w-full text-xs text-gray-400 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-indigo-950 file:text-indigo-300 hover:file:bg-indigo-900/60 file:cursor-pointer"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Security settings inside the form */}
                        <div className="pt-6 border-t border-gray-900 space-y-5">
                            <h2 className="text-base font-bold text-white flex items-center space-x-2 pb-2">
                                <Lock className="h-5 w-5 text-indigo-400" />
                                <span>Security Settings</span>
                            </h2>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">New Password (optional)</label>
                                    <input
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="••••••••"
                                        className="w-full bg-[#0d1323] border border-gray-800 rounded-xl px-4 py-3 text-xs text-white"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Confirm New Password</label>
                                    <input
                                        type="password"
                                        value={passwordConfirmation}
                                        onChange={(e) => setPasswordConfirmation(e.target.value)}
                                        placeholder="••••••••"
                                        className="w-full bg-[#0d1323] border border-gray-800 rounded-xl px-4 py-3 text-xs text-white"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="pt-6 border-t border-gray-900 flex justify-end">
                            <button
                                type="submit"
                                disabled={loading}
                                className="inline-flex items-center space-x-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold text-xs px-5 py-3 rounded-xl shadow-lg hover:opacity-95 disabled:opacity-50 transition-opacity"
                            >
                                <Save className="h-4.5 w-4.5" />
                                <span>{loading ? 'Saving Settings...' : 'Save Profile Settings'}</span>
                            </button>
                        </div>
                    </form>
                </div>

                {/* Avatar Preview Card */}
                <div className="bg-[#0a0e1a] border border-gray-800 rounded-3xl p-6 shadow-xl h-fit text-center space-y-4">
                    <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider text-left border-b border-gray-900 pb-3">Avatar Preview</h2>
                    
                    <div className="flex justify-center py-4">
                        <img 
                            src={profilePhotoPath || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=4f46e5&color=fff`} 
                            alt="avatar preview" 
                            className="h-28 w-28 rounded-2xl object-cover border-2 border-indigo-500/20 shadow-lg"
                            onError={(e) => {
                                // Fallback avatar if URL breaks
                                (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=4f46e5&color=fff`;
                            }}
                        />
                    </div>
                    <div>
                        <span className="text-sm font-bold text-white block">{name}</span>
                        <span className="text-xs text-indigo-400 capitalize bg-indigo-950 px-2 py-0.5 rounded border border-indigo-900/50 inline-block mt-2 font-semibold">
                            {user.role} Account
                        </span>
                    </div>
                    <p className="text-xs text-gray-500 pt-2 leading-relaxed">
                        Avatar URLs should point to HTTPS public images (like Unsplash). If the URL is invalid, a placeholder is automatically generated.
                    </p>
                </div>
            </div>
        </div>
    );
};
