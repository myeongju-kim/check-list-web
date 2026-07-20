"use client";

import { useState, type FormEvent } from "react";
import { useRecurringTasks } from "@/lib/firebase/hooks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Trash2, Repeat } from "lucide-react";

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
// Display order: Monday first
const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0];

function DayToggles({ selected, onToggle }: { selected: number[]; onToggle: (day: number) => void }) {
    return (
        <div className="flex gap-1.5">
            {DAY_ORDER.map(day => {
                const isSelected = selected.includes(day);
                return (
                    <button
                        key={day}
                        type="button"
                        onClick={() => onToggle(day)}
                        className={`w-9 h-9 rounded-full text-xs font-semibold transition-all ${
                            isSelected
                                ? "bg-primary text-primary-foreground"
                                : "bg-muted text-muted-foreground hover:bg-muted/70"
                        }`}
                    >
                        {DAY_LABELS[day]}
                    </button>
                );
            })}
        </div>
    );
}

export function RecurringTasks() {
    const { tasks, loading, addTask, updateTaskDays, deleteTask } = useRecurringTasks();
    const [inputValue, setInputValue] = useState("");
    const [selectedDays, setSelectedDays] = useState<number[]>([]);

    const toggleNewDay = (day: number) => {
        setSelectedDays(prev =>
            prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
        );
    };

    const handleAdd = async (e: FormEvent) => {
        e.preventDefault();
        if (!inputValue.trim() || selectedDays.length === 0) return;
        await addTask(inputValue.trim(), selectedDays);
        setInputValue("");
        setSelectedDays([]);
    };

    const toggleExistingDay = async (taskId: string, currentDays: number[], day: number) => {
        const newDays = currentDays.includes(day)
            ? currentDays.filter(d => d !== day)
            : [...currentDays, day];
        if (newDays.length === 0) return; // A task must run on at least one day
        await updateTaskDays(taskId, newDays);
    };

    return (
        <div className="bg-muted/30 p-4 rounded-xl border border-border space-y-4">
            <form onSubmit={handleAdd} className="space-y-3">
                <div className="flex gap-2">
                    <Input
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        placeholder="Add a recurring task..."
                        className="flex-1 bg-background"
                    />
                    <Button
                        type="submit"
                        size="icon"
                        className="shrink-0"
                        disabled={!inputValue.trim() || selectedDays.length === 0}
                    >
                        <Plus className="w-4 h-4" />
                    </Button>
                </div>
                <DayToggles selected={selectedDays} onToggle={toggleNewDay} />
            </form>

            {!loading && tasks.length > 0 && (
                <div className="pt-4 border-t border-border space-y-4">
                    {tasks.map(task => (
                        <div key={task.id} className="group space-y-2">
                            <div className="flex items-center gap-2">
                                <Repeat className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                                <p className="flex-1 text-sm font-medium">{task.text}</p>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => deleteTask(task.id)}
                                    className="h-7 w-7 text-muted-foreground hover:text-destructive"
                                >
                                    <Trash2 className="w-3.5 h-3.5" />
                                </Button>
                            </div>
                            <DayToggles
                                selected={task.daysOfWeek}
                                onToggle={(day) => toggleExistingDay(task.id, task.daysOfWeek, day)}
                            />
                        </div>
                    ))}
                </div>
            )}

            {!loading && tasks.length === 0 && (
                <p className="text-xs text-muted-foreground pt-2">
                    Tasks added here will automatically appear in Today on the selected days.
                </p>
            )}
        </div>
    );
}
