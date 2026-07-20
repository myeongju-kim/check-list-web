"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth/AuthContext";
import { useGoalsSettings } from "@/lib/firebase/hooks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RecurringTasks } from "@/components/RecurringTasks";
import { useTheme } from "next-themes";
import { Moon, Sun, Lock, Unlock, Repeat } from "lucide-react";

export default function SettingsPage() {
    const { user, logout } = useAuth();
    const { theme, setTheme } = useTheme();
    const { settings, updateVisibility, verifyPassword } = useGoalsSettings();

    const [isPasswordPromptOpen, setIsPasswordPromptOpen] = useState(false);
    const [passwordInput, setPasswordInput] = useState("");
    const [passwordError, setPasswordError] = useState("");

    const handleToggleGoals = async () => {
        setPasswordError("");
        if (verifyPassword(passwordInput)) {
            await updateVisibility(!settings.showGoals);
            setIsPasswordPromptOpen(false);
            setPasswordInput("");
        } else {
            setPasswordError("Incorrect password");
        }
    };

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
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                        Recurring Tasks
                        <Repeat className="w-4 h-4 text-muted-foreground" />
                    </h3>
                    <RecurringTasks />
                </section>

                <section className="space-y-3">
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                        Goals Visibility
                        {settings.showGoals ? <Unlock className="w-4 h-4 text-emerald-500" /> : <Lock className="w-4 h-4 text-red-500" />}
                    </h3>
                    <div className="bg-muted/30 p-4 rounded-xl border border-border space-y-4">
                        <div className="flex justify-between items-center">
                            <div>
                                <p className="font-medium text-sm">Bucket List (Goals)</p>
                                <p className="text-xs text-muted-foreground mt-0.5">
                                    {settings.showGoals ? "Currently visible" : "Currently hidden"}
                                </p>
                            </div>
                            <Button
                                variant={settings.showGoals ? "destructive" : "default"}
                                onClick={() => {
                                    if (isPasswordPromptOpen) {
                                        setIsPasswordPromptOpen(false);
                                        setPasswordInput("");
                                        setPasswordError("");
                                    } else {
                                        setIsPasswordPromptOpen(true);
                                    }
                                }}
                            >
                                {settings.showGoals ? "Hide Goals" : "Show Goals"}
                            </Button>
                        </div>

                        {isPasswordPromptOpen && (
                            <div className="pt-4 border-t flex flex-col gap-2">
                                <div className="flex items-center gap-2">
                                    <Input
                                        type="password"
                                        placeholder="Enter password"
                                        value={passwordInput}
                                        onChange={(e) => setPasswordInput(e.target.value)}
                                        className="flex-1"
                                    />
                                    <Button onClick={handleToggleGoals}>Confirm</Button>
                                </div>
                                {passwordError && (
                                    <p className="text-sm text-destructive ml-1">{passwordError}</p>
                                )}
                            </div>
                        )}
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
