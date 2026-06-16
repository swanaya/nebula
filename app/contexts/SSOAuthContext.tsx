'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

const AUTH_SERVICE_URL = process.env.NEXT_PUBLIC_AUTH_URL || 'http://localhost:5689';
const ACCOUNT_SERVICE_URL = process.env.NEXT_PUBLIC_ACCOUNT_URL || 'http://localhost:8956';
const APP_SOURCE = 'ketivee_drive';

interface User {
    id: string;
    email: string;
    username: string;
    full_name: string;
    role: string;
    avatar?: string;
}

interface SSOAuthContextType {
    user: User | null;
    token: string | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    login: () => void;
    logout: () => void;
    goToAccount: () => void;
}

const SSOAuthContext = createContext<SSOAuthContextType | undefined>(undefined);

export function SSOAuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const initAuth = async () => {
            try {
                const urlParams = new URLSearchParams(window.location.search);
                const urlToken = urlParams.get('token');

                if (urlToken) {
                    localStorage.setItem('auth_token', urlToken);
                    window.history.replaceState({}, '', window.location.pathname);
                }

                const storedToken = localStorage.getItem('auth_token');

                if (storedToken) {
                    setToken(storedToken);
                    const userData = await validateToken(storedToken);
                    if (userData) {
                        setUser(userData);
                    } else {
                        localStorage.removeItem('auth_token');
                        setToken(null);
                    }
                }
            } catch (error) {
                console.error('Auth initialization error:', error);
            } finally {
                setIsLoading(false);
            }
        };

        initAuth();

        const handleStorageChange = (e: StorageEvent) => {
            if (e.key === 'auth_token') {
                const newToken = e.newValue;
                if (newToken) {
                    setToken(newToken);
                    validateToken(newToken).then(userData => {
                        if (userData) setUser(userData);
                    });
                } else {
                    setUser(null);
                    setToken(null);
                }
            }
        };

        window.addEventListener('storage', handleStorageChange);
        return () => window.removeEventListener('storage', handleStorageChange);
    }, []);

    const validateToken = async (authToken: string): Promise<User | null> => {
        try {
            const response = await fetch(`${AUTH_SERVICE_URL}/api/auth/me`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${authToken}`,
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) return null;
            const data = await response.json();
            return data.user || data;
        } catch (error) {
            console.error('Token validation error:', error);
            return null;
        }
    };

    const login = () => {
        const returnUrl = encodeURIComponent(window.location.href);
        window.location.href = `${AUTH_SERVICE_URL}/login?source=${APP_SOURCE}&returnUrl=${returnUrl}`;
    };

    const logout = () => {
        localStorage.removeItem('auth_token');
        setUser(null);
        setToken(null);
        window.location.href = `${AUTH_SERVICE_URL}/api/auth/logout?returnUrl=${encodeURIComponent(window.location.origin)}`;
    };

    const goToAccount = () => {
        window.location.href = ACCOUNT_SERVICE_URL;
    };

    return (
        <SSOAuthContext.Provider value={{ user, token, isLoading, isAuthenticated: !!user && !!token, login, logout, goToAccount }}>
            {children}
        </SSOAuthContext.Provider>
    );
}

export function useSSOAuth() {
    const context = useContext(SSOAuthContext);
    if (context === undefined) {
        throw new Error('useSSOAuth must be used within a SSOAuthProvider');
    }
    return context;
}

export function useOptionalAuth() {
    const context = useContext(SSOAuthContext);
    if (context === undefined) {
        return {
            user: null,
            token: null,
            isLoading: false,
            isAuthenticated: false,
            login: () => {
                window.location.href = `${AUTH_SERVICE_URL}/login?source=${APP_SOURCE}&returnUrl=${encodeURIComponent(window.location.href)}`;
            },
            logout: () => { },
            goToAccount: () => { window.location.href = ACCOUNT_SERVICE_URL; }
        };
    }
    return context;
}
