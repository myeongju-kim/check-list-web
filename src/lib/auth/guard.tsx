"use client";

import { useAuth } from "./AuthContext";
import { useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";

export function AuthGuard({ children }: { children: React.ReactNode }) {
    const { user, loading, isAuthorized, logout } = useAuth();
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        if (!loading) {
            if (!user) {
                router.push("/login");
            } else if (isAuthorized && pathname === "/login") {
                router.push("/today");
            }
        }
    }, [user, loading, isAuthorized, pathname, router]);

    if (loading) {
        return (
            <div className="flex h-screen w-screen items-center justify-center">
                <div className="animate-pulse flex flex-col items-center">
                    <div className="h-8 w-8 rounded-full border-4 border-t-blue-500 border-gray-200 animate-spin"></div>
                    <p className="mt-4 text-sm text-gray-500">Loading...</p>
                </div>
            </div>
        );
    }

    if (user && !isAuthorized) {
        return (
            <div className="flex h-screen w-screen flex-col items-center justify-center p-6 text-center space-y-4">
                <h1 className="text-2xl font-bold text-destructive">Access Denied</h1>
                <p className="text-muted-foreground">
                    Your email ({user.email}) is not authorized to use this application.
                </p>
                <button
                    onClick={() => logout()}
                    className="px-4 py-2 bg-primary text-primary-foreground rounded-lg"
                >
                    Sign in with a different account
                </button>
            </div>
        );
    }

    return <>{children}</>;
}
