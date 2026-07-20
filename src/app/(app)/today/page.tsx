"use client";

import { format } from "date-fns";
import { Checklist } from "@/components/Checklist";
import { useRecurringSeeder } from "@/lib/firebase/hooks";

export default function TodayPage() {
    const todayDateString = format(new Date(), "yyyy-MM-dd");
    useRecurringSeeder(todayDateString);

    return (
        <div className="space-y-8 pb-20">
            <header>
                <h2 className="text-3xl font-extrabold tracking-tight">Today</h2>
                <p className="text-muted-foreground mt-1">
                    {format(new Date(), "EEEE, MMMM d")}
                </p>
            </header>

            <Checklist dateString={todayDateString} />
        </div>
    );
}
