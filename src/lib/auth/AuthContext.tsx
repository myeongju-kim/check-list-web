"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { User, onAuthStateChanged, signOut, signInWithPopup, GoogleAuthProvider } from "firebase/auth";
import { auth } from "@/lib/firebase/client";

interface AuthContextType {
    user: User | null;
    loading: boolean;
    isAuthorized: boolean;
    signInWithGoogle: () => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    loading: true,
    isAuthorized: false,
    signInWithGoogle: async () => { },
    logout: async () => { },
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [isAuthorized, setIsAuthorized] = useState(false);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            console.log("Auth State Changed:", currentUser?.email);
            const allowedEmails = process.env.NEXT_PUBLIC_ALLOWED_EMAILS?.split(",").map(e => e.trim()) || [];

            if (currentUser && currentUser.email) {
                if (allowedEmails.includes(currentUser.email)) {
                    setUser(currentUser);
                    setIsAuthorized(true);
                } else {
                    console.warn(`Email ${currentUser.email} is not in the allowlist.`);
                    setUser(currentUser); // Keep user object but mark as unauthorized
                    setIsAuthorized(false);
                }
            } else {
                setUser(null);
                setIsAuthorized(false);
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const signInWithGoogle = async () => {
        const provider = new GoogleAuthProvider();
        // Force account selection screen
        provider.setCustomParameters({
            prompt: 'select_account'
        });
        await signInWithPopup(auth, provider);
    };

    const logout = async () => {
        await signOut(auth);
    };

    return (
        <AuthContext.Provider value={{ user, loading, isAuthorized, signInWithGoogle, logout }}>
            {children}
        </AuthContext.Provider>
    );
};
