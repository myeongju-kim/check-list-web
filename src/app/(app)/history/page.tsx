"use client";

import { useState } from "react";
import { format, parseISO, subDays, addDays, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isToday, startOfWeek, endOfWeek, subWeeks, addWeeks } from "date-fns";
import { Checklist } from "@/components/Checklist";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, List, CalendarDays } from "lucide-react";
import { useMonthStats } from "@/lib/firebase/hooksMonth";

type ViewMode = "day" | "week" | "month";

export default function HistoryPage() {
    const [selectedDate, setSelectedDate] = useState<Date>(new Date());
    const [viewMode, setViewMode] = useState<ViewMode>("day");

    const dateString = format(selectedDate, "yyyy-MM-dd");
    const { stats, loading } = useMonthStats(selectedDate);

    const handlePrev = () => {
        if (viewMode === "day") setSelectedDate(prev => subDays(prev, 1));
        if (viewMode === "week") setSelectedDate(prev => subWeeks(prev, 1));
        if (viewMode === "month") {
            const prev = new Date(selectedDate);
            prev.setMonth(prev.getMonth() - 1);
            setSelectedDate(prev);
        }
    };

    const handleNext = () => {
        if (viewMode === "day") setSelectedDate(prev => addDays(prev, 1));
        if (viewMode === "week") setSelectedDate(prev => addWeeks(prev, 1));
        if (viewMode === "month") {
            const next = new Date(selectedDate);
            next.setMonth(next.getMonth() + 1);
            setSelectedDate(next);
        }
    };

    const currentMonthStart = startOfMonth(selectedDate);
    const currentMonthEnd = endOfMonth(selectedDate);
    const daysInMonth = eachDayOfInterval({ start: currentMonthStart, end: currentMonthEnd });

    const currentWeekStart = startOfWeek(selectedDate);
    const currentWeekEnd = endOfWeek(selectedDate);
    const daysInWeek = eachDayOfInterval({ start: currentWeekStart, end: currentWeekEnd });

    // For a proper calendar grid, we might need padding days, but a simple wrap is often enough for mobile MVP
    // Let's create a simple 7-column grid
    const startDayOfWeek = currentMonthStart.getDay();
    const emptyPrefixDays = Array.from({ length: startDayOfWeek }).map((_, i) => i);

    const renderDayButton = (day: Date, hideEmptyBorder = false) => {
        const dayStr = format(day, "yyyy-MM-dd");
        const dayStats = stats[dayStr];
        const isSelected = isSameDay(day, selectedDate);
        const isCurrentToday = isToday(day);

        let statusColor = "bg-transparent";
        if (dayStats) {
            if (dayStats.doneCount === dayStats.totalCount && dayStats.totalCount > 0) {
                statusColor = "bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30";
            } else if (dayStats.doneCount > 0) {
                statusColor = "bg-orange-500/20 text-orange-700 dark:text-orange-400 border border-orange-500/30";
            } else if (dayStats.totalCount > 0) {
                statusColor = "bg-rose-500/10 text-rose-500 border border-rose-500/20";
            }
        }

        return (
            <button
                key={dayStr}
                onClick={() => {
                    setSelectedDate(day);
                    setViewMode("day");
                }}
                className={`
                    relative h-14 w-full rounded-lg flex flex-col items-center justify-center text-sm transition-all
                    hover:bg-muted/80
                    ${isSelected ? 'ring-2 ring-primary ring-offset-1 dark:ring-offset-background' : ''}
                    ${isCurrentToday ? 'font-bold' : ''}
                    ${statusColor}
                    ${!dayStats ? `text-foreground hover:bg-muted/50 ${hideEmptyBorder ? 'border border-transparent' : 'border border-border/50'}` : ''}
                `}
            >
                <span>{format(day, "d")}</span>
                {dayStats ? (
                    <span className="text-[10px] mt-0.5 opacity-80 font-medium">
                        {dayStats.doneCount}/{dayStats.totalCount}
                    </span>
                ) : (
                    <span className="text-[10px] mt-0.5 opacity-0">-</span>
                )}
            </button>
        );
    };

    return (
        <div className="space-y-6 pb-20">
            <header className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-3xl font-extrabold tracking-tight">History</h2>
                        <p className="text-muted-foreground mt-1">
                            Review your past checklists
                        </p>
                    </div>
                    <div className="flex bg-muted/50 p-1 rounded-xl">
                        <Button
                            variant={viewMode === "day" ? "default" : "ghost"}
                            size="sm"
                            className="rounded-lg h-8 px-2 sm:px-3"
                            onClick={() => setViewMode("day")}
                        >
                            <List className="w-4 h-4 mr-1 hidden sm:inline-block" /> Day
                        </Button>
                        <Button
                            variant={viewMode === "week" ? "default" : "ghost"}
                            size="sm"
                            className="rounded-lg h-8 px-2 sm:px-3"
                            onClick={() => setViewMode("week")}
                        >
                            <CalendarDays className="w-4 h-4 mr-1 hidden sm:inline-block" /> Week
                        </Button>
                        <Button
                            variant={viewMode === "month" ? "default" : "ghost"}
                            size="sm"
                            className="rounded-lg h-8 px-2 sm:px-3"
                            onClick={() => setViewMode("month")}
                        >
                            <CalendarIcon className="w-4 h-4 mr-1 hidden sm:inline-block" /> Month
                        </Button>
                    </div>
                </div>

                {/* Navigation */}
                <div className="flex items-center justify-between p-2 bg-muted/30 rounded-xl border border-border">
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={handlePrev}
                        className="h-10 w-10"
                    >
                        <ChevronLeft className="w-5 h-5" />
                    </Button>

                    <div className="flex items-center gap-2 relative">
                        <CalendarIcon className="w-4 h-4 text-muted-foreground" />
                        <span className="font-semibold">
                            {viewMode === "day" && format(selectedDate, "MMM d, yyyy")}
                            {viewMode === "week" && `${format(currentWeekStart, "MMM d")} - ${format(currentWeekEnd, "MMM d, yyyy")}`}
                            {viewMode === "month" && format(selectedDate, "MMMM yyyy")}
                        </span>
                        {viewMode === "day" && (
                            <input
                                type="date"
                                value={dateString}
                                onChange={(e) => {
                                    if (e.target.value) {
                                        setSelectedDate(parseISO(e.target.value));
                                    }
                                }}
                                className="absolute inset-0 opacity-0 cursor-pointer w-full"
                            />
                        )}
                    </div>

                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={handleNext}
                        className="h-10 w-10"
                    >
                        <ChevronRight className="w-5 h-5" />
                    </Button>
                </div>
            </header>

            {viewMode === "day" && (
                <Checklist dateString={dateString} key={dateString} />
            )}

            {viewMode === "week" && (
                <div className="bg-card border border-border rounded-xl p-4 shadow-sm animate-in fade-in zoom-in-95 duration-200">
                    <div className="grid grid-cols-7 gap-1 text-center mb-2">
                        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (
                            <div key={day} className="text-xs font-semibold text-muted-foreground p-2">
                                {day}
                            </div>
                        ))}
                    </div>
                    <div className="grid grid-cols-7 gap-1">
                        {daysInWeek.map(day => renderDayButton(day))}
                    </div>
                </div>
            )}

            {viewMode === "month" && (
                <div className="bg-card border border-border rounded-xl p-4 shadow-sm animate-in fade-in zoom-in-95 duration-200">
                    <div className="grid grid-cols-7 gap-1 text-center mb-2">
                        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (
                            <div key={day} className="text-xs font-semibold text-muted-foreground p-2">
                                {day}
                            </div>
                        ))}
                    </div>
                    <div className="grid grid-cols-7 gap-1">
                        {emptyPrefixDays.map(i => (
                            <div key={`empty-${i}`} className="h-14 w-full rounded-md bg-transparent" />
                        ))}

                        {daysInMonth.map(day => renderDayButton(day, true))}
                    </div>
                </div>
            )}
        </div>
    );
}
