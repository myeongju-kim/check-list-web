"use client";

import { useAuth } from "@/lib/auth/AuthContext";
import { Button } from "@/components/ui/button";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";

export default function SettingsPage() {
    const { user, logout } = useAuth();
    const { theme, setTheme } = useTheme();

    return (
        <div className="space-y-6">
            <header>
                <h2 className="text-3xl font-extrabold tracking-tight">Settings</h2>
                <p className="text-muted-foreground mt-1">Manage your account and preferences.</p>
            </header>

            <div className="space-y-6">
                <section className="space-y-3">
                    <h3 className="text-lg font-semibold">Account</h3>
                    <div className="bg-muted/30 p-4 rounded-xl border border-border flex justify-between items-center">
                        <div>
                            <p className="font-medium text-sm text-muted-foreground">Signed in as</p>
                            <p className="font-medium">{user?.email}</p>
                        </div>
                    </div>
                </section>

                <section className="space-y-3">
                    <h3 className="text-lg font-semibold">Appearance</h3>
                    <div className="flex gap-2">
                        <Button
                            variant={theme === "light" ? "default" : "outline"}
                            className="flex-1 rounded-xl h-12"
                            onClick={() => setTheme("light")}
                        >
                            <Sun className="mr-2 h-4 w-4" /> Light
                        </Button>
                        <Button
                            variant={theme === "dark" ? "default" : "outline"}
                            className="flex-1 rounded-xl h-12"
                            onClick={() => setTheme("dark")}
                        >
                            <Moon className="mr-2 h-4 w-4" /> Dark
                        </Button>
                    </div>
                </section>

                <div className="pt-8 border-t border-border mt-8">
                    <Button variant="destructive" onClick={logout} className="w-full h-12 rounded-xl">
                        Sign out
                    </Button>
                </div>
            </div>
        </div>
    );
}
