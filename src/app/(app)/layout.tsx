"use client";

import { AuthGuard } from "@/lib/auth/guard";
import { useGoalsSettings } from "@/lib/firebase/hooks";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Calendar, CheckSquare, Settings, Target } from "lucide-react";

export default function AppLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const { settings } = useGoalsSettings();

    const allNavItems = [
        { name: "Today", path: "/today", icon: CheckSquare },
        { name: "Goals", path: "/goals", icon: Target },
        { name: "History", path: "/history", icon: Calendar },
        { name: "Settings", path: "/settings", icon: Settings },
    ];

    const navItems = allNavItems.filter(item => {
        if (item.name === "Goals" && !settings.showGoals) return false;
        return true;
    });


    return (
        <AuthGuard>
            <div className="flex flex-col h-screen w-full max-w-2xl mx-auto bg-background shadow-xl md:border-x border-border">
                {/* Mobile-friendly bottom nav or Desktop top/side nav */}
                <header className="sticky top-0 z-10 p-4 bg-background/80 backdrop-blur-md border-b border-border flex items-center justify-between">
                    <h1 className="text-xl font-bold tracking-tight text-primary">킹명주의 체크리스트</h1>
                </header>

                <main className="flex-1 overflow-y-auto w-full p-4 mb-16 md:mb-0">
                    {children}
                </main>

                {/* Bottom Nav for mobile (visible everywhere) */}
                <nav className="fixed bottom-0 w-full max-w-2xl bg-background border-t border-border z-10 pb-safe">
                    <ul className="flex justify-around items-center h-16 px-4">
                        {navItems.map((item) => {
                            const isActive = pathname === item.path;
                            return (
                                <li key={item.path} className="flex-1">
                                    <Link
                                        href={item.path}
                                        className={`flex flex-col items-center justify-center h-full w-full space-y-1 rounded-xl transition-all ${isActive
                                            ? "text-primary bg-primary/10"
                                            : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                                            }`}
                                    >
                                        <item.icon className="w-5 h-5" />
                                        <span className="text-[10px] font-medium">{item.name}</span>
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </nav>
            </div>
        </AuthGuard>
    );
}
