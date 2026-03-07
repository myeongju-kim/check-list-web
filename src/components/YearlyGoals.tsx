"use client";

import { useState, type FormEvent } from "react";
import { useYearlyGoals, type GoalPeriod } from "@/lib/firebase/hooks";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { GoalItem } from "./GoalItem";

export function YearlyGoals({ year }: { year: string }) {
    const { goals, loading, addGoal, toggleGoal, updateGoalText, deleteGoal } = useYearlyGoals(year);

    const renderSection = (title: string, period: GoalPeriod, description: string) => {
        const sectionGoals = goals.filter(g => g.period === period);

        return (
            <div className="mb-12">
                <div className="mb-5">
                    <h3 className="text-2xl font-extrabold tracking-tight text-primary">{title}</h3>
                    <p className="text-sm font-medium text-muted-foreground mt-1.5">{description}</p>
                </div>

                <div className="space-y-4">
                    <AnimatePresence>
                        {sectionGoals.map(goal => (
                            <GoalItem
                                key={goal.id}
                                item={goal}
                                onToggle={toggleGoal}
                                onUpdateText={updateGoalText}
                                onDelete={deleteGoal}
                            />
                        ))}
                    </AnimatePresence>

                    {!loading && sectionGoals.length === 0 && (
                        <div className="py-8 text-center border-2 border-dashed border-muted/60 rounded-2xl bg-muted/10">
                            <p className="text-muted-foreground text-sm font-medium mb-1">목표가 아직 없습니다.</p>
                            <p className="text-muted-foreground text-xs opacity-70">도전하고 싶은 목표를 아래에서 추가해보세요.</p>
                        </div>
                    )}

                    <AddGoalForm period={period} onAdd={(text) => addGoal(text, period)} />
                </div>
            </div>
        );
    };

    if (loading && goals.length === 0) {
        return (
            <div className="space-y-12">
                {[1, 2, 3].map(i => (
                    <div key={i} className="space-y-5">
                        <div className="h-8 w-48 bg-muted animate-pulse rounded-lg" />
                        <div className="h-20 w-full bg-muted animate-pulse rounded-2xl" />
                    </div>
                ))}
            </div>
        );
    }

    return (
        <div className="pb-10">
            {renderSection("🔥 올해의 핵심 목표", "YEAR", "이번 년도에 반드시 이뤄야 할 가장 중요한 목표들")}
            {renderSection("🌱 상반기 목표", "H1", "1월부터 6월까지 달성할 상반기 스텝")}
            {renderSection("🍁 하반기 목표", "H2", "7월부터 12월까지 달성할 하반기 스텝")}
        </div>
    );
}

function AddGoalForm({ period, onAdd }: { period: GoalPeriod; onAdd: (text: string) => void }) {
    const [value, setValue] = useState("");

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (!value.trim()) return;
        onAdd(value.trim());
        setValue("");
    };

    return (
        <form onSubmit={handleSubmit} className="flex gap-3 mt-4">
            <Input
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="새로운 목표를 추가하세요..."
                className="h-14 text-base font-medium border-2 border-transparent bg-muted/40 focus-visible:border-primary/40 focus-visible:bg-transparent rounded-2xl shadow-none transition-all"
            />
            <Button type="submit" size="icon" className="h-14 w-14 rounded-2xl shrink-0 shadow-sm hover:shadow-md transition-all">
                <Plus className="w-6 h-6" />
            </Button>
        </form>
    );
}
