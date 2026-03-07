"use client";

import { useState } from "react";
import { format } from "date-fns";
import { YearlyGoals } from "@/components/YearlyGoals";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function GoalsPage() {
    const currentYear = new Date().getFullYear();
    const [selectedYear, setSelectedYear] = useState(currentYear);

    const handlePreviousYear = () => setSelectedYear(prev => prev - 1);
    const handleNextYear = () => setSelectedYear(prev => prev + 1);

    return (
        <div className="space-y-10 pb-20">
            <header className="flex flex-col items-center justify-center space-y-4 pt-6">
                <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Bucket List</p>
                <div className="flex items-center justify-center gap-6">
                    <Button variant="ghost" size="icon" onClick={handlePreviousYear} className="rounded-full w-10 h-10 hover:bg-muted/50">
                        <ChevronLeft className="w-5 h-5" />
                    </Button>
                    <h2 className="text-5xl font-black tracking-tight select-none">
                        {selectedYear}
                    </h2>
                    <Button variant="ghost" size="icon" onClick={handleNextYear} className="rounded-full w-10 h-10 hover:bg-muted/50">
                        <ChevronRight className="w-5 h-5" />
                    </Button>
                </div>
            </header>

            <section className="bg-background">
                <YearlyGoals year={selectedYear.toString()} />
            </section>
        </div>
    );
}
