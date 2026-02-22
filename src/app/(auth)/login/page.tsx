"use client";

import { useAuth } from "@/lib/auth/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export default function LoginPage() {
    const { signInWithGoogle, loading, user, isAuthorized, logout } = useAuth();
    const [isSigningIn, setIsSigningIn] = useState(false);
    const router = useRouter();

    useEffect(() => {
        if (!loading && user && isAuthorized) {
            router.push("/today");
        }
    }, [user, loading, isAuthorized, router]);

    const handleSignIn = async () => {
        try {
            setIsSigningIn(true);
            await signInWithGoogle();
        } catch (error: any) {
            console.error(error);
            toast.error("Failed to sign in", {
                description: error?.message || "An unexpected error occurred",
            });
        } finally {
            setIsSigningIn(false);
        }
    };

    if (loading || (user && isAuthorized)) {
        return (
            <div className="flex h-screen w-screen items-center justify-center">
                <div className="animate-pulse flex flex-col items-center">
                    <div className="h-8 w-8 rounded-full border-4 border-t-blue-500 border-gray-200 animate-spin"></div>
                    <p className="mt-4 text-sm text-gray-500">Redirecting...</p>
                </div>
            </div>
        );
    }

    if (user && !isAuthorized) {
        return (
            <div className="flex min-h-screen items-center justify-center p-4 bg-muted/40 text-center">
                <Card className="w-full max-w-md shadow-lg border-destructive/20 border-2">
                    <CardHeader className="space-y-1">
                        <CardTitle className="text-2xl font-bold text-destructive">Access Denied</CardTitle>
                        <CardDescription>
                            This email is not in the allowlist.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="bg-muted p-3 rounded-lg text-sm font-mono break-all">
                            {user.email}
                        </div>
                        <p className="text-sm text-muted-foreground">
                            Please contact the administrator or try another account.
                        </p>
                        <Button onClick={() => logout()} className="w-full h-12">
                            Try another account
                        </Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen items-center justify-center p-4 bg-muted/40">
            <Card className="w-full max-w-md shadow-lg border-muted">
                <CardHeader className="text-center space-y-2">
                    <div className="mx-auto bg-primary/10 w-12 h-12 rounded-full flex items-center justify-center mb-2">
                        <CheckCircle2 className="w-6 h-6 text-primary" />
                    </div>
                    <CardTitle className="text-2xl font-bold">Welcome Back</CardTitle>
                    <CardDescription>
                        Sign in to manage your daily checklists
                    </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col space-y-4 pt-4">
                    <Button
                        disabled={isSigningIn}
                        onClick={handleSignIn}
                        className="w-full h-12 text-md transition-all active:scale-95"
                    >
                        {isSigningIn ? "Signing in..." : "Continue with Google"}
                    </Button>
                    <p className="text-sm text-center text-muted-foreground mt-4">
                        Authorized accounts only
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}
