import React, { createContext, useContext, useState, useCallback } from 'react';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface Toast {
    id: string;
    message: string;
    type: ToastType;
}

interface ToastContextType {
    showToast: (message: string, type: ToastType) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [toasts, setToasts] = useState<Toast[]>([]);

    const showToast = useCallback((message: string, type: ToastType) => {
        const id = Math.random().toString(36).substring(2, 9);
        setToasts((prev) => [...prev, { id, message, type }]);

        // Auto remove after 4 seconds
        setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== id));
        }, 4000);
    }, []);

    const removeToast = (id: string) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    };

    return (
        <ToastContext.Provider value={{ showToast }}>
            {children}
            
            {/* Toast Container */}
            <div className="fixed top-6 right-6 z-50 space-y-3 max-w-sm w-full pointer-events-none">
                {toasts.map((toast) => {
                    let Icon = Info;
                    let bgColor = 'bg-gray-900/95 border-gray-800 text-gray-200';
                    let iconColor = 'text-indigo-400';

                    if (toast.type === 'success') {
                        Icon = CheckCircle;
                        bgColor = 'bg-green-950/95 border-green-900/40 text-green-200';
                        iconColor = 'text-green-400';
                    } else if (toast.type === 'error') {
                        Icon = AlertCircle;
                        bgColor = 'bg-red-950/95 border-red-900/40 text-red-200';
                        iconColor = 'text-red-400';
                    } else if (toast.type === 'warning') {
                        Icon = AlertTriangle;
                        bgColor = 'bg-yellow-950/95 border-yellow-900/40 text-yellow-250';
                        iconColor = 'text-yellow-450';
                    }

                    return (
                        <div
                            key={toast.id}
                            className={`flex items-start p-4 rounded-2xl border backdrop-blur-md shadow-2xl pointer-events-auto transition-all duration-350 transform translate-y-0 scale-100 animate-slide-in ${bgColor}`}
                        >
                            <div className="flex-shrink-0">
                                <Icon className={`h-5 w-5 ${iconColor}`} />
                            </div>
                            <div className="ml-3 flex-1 pt-0.5">
                                <p className="text-xs font-semibold leading-relaxed">{toast.message}</p>
                            </div>
                            <div className="ml-4 flex-shrink-0 flex">
                                <button
                                    onClick={() => removeToast(toast.id)}
                                    className="inline-flex text-gray-500 hover:text-gray-300 focus:outline-none"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>
        </ToastContext.Provider>
    );
};

export const useToast = () => {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error('useToast must be used within a ToastProvider');
    }
    return context;
};
