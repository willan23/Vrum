import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { AuthService } from './AuthService';

interface GuestUser {
    uid: string;
    email: string;
    displayName: string;
    photoURL: string | null;
    isAnonymous: boolean;
}

interface AuthContextType {
    user: User | GuestUser | null;
    isGuest: boolean;
    loading: boolean;
    loginAsGuest: () => void;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | GuestUser | null>(null);
    const [isGuest, setIsGuest] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = AuthService.subscribeToAuthChanges((u) => {
            if (u) {
                setUser(u);
                setIsGuest(false);
            } else if (!isGuest) {
                setUser(null);
            }
            setLoading(false);
        });
        return unsubscribe;
    }, [isGuest]);

    const loginAsGuest = () => {
        const guest: GuestUser = {
            uid: 'guest-' + Date.now(),
            email: 'convidado@vrum.app',
            displayName: 'Convidado Vrum',
            photoURL: null,
            isAnonymous: true,
        };
        setUser(guest);
        setIsGuest(true);
    };

    const logout = async () => {
        setIsGuest(false);
        setUser(null);
        await AuthService.logout().catch(() => {});
    };

    return (
        <AuthContext.Provider value={{ user, isGuest, loading, loginAsGuest, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
